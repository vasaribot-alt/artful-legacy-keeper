// Ranks an artist's own catalogue against the photograph a collector shared.
// One model call describes the photograph; cached descriptions and details then
// shortlist catalogue works, which are compared with it visually in small batches.
import { streamResponse } from "npm:@lovable.dev/ai-gateway@0.3.8";
import type {} from "../_shared/ai-gateway/models.d.ts";

export interface CatalogueWork {
  id: string;
  title: string | null;
  year: number | null;
  series: string | null;
  medium: string | null;
  height: number | null;
  width: number | null;
  global_artwork_id: number | null;
  ai_description: string | null;
  image_url: string | null;
}

export interface CollectorWork {
  title?: string | null;
  year?: number | string | null;
  height?: number | string | null;
  width?: number | string | null;
  image_url: string;
}

export interface Suggestion {
  artwork_id: string;
  title: string | null;
  year: number | null;
  series: string | null;
  global_artwork_id: number | null;
  image_url: string | null;
  confidence: number;
  reason: string;
}

const SHORTLIST = 32;
const BATCH = 8;
const MIN_CONFIDENCE = 0.4;
const MAX_SUGGESTIONS = 3;
const STOP = new Set("the and with from that this into over under each are was its for all four two one very set per square artwork painting work image photo photograph visible dominant colors colours color colour palette composition features appears medium text numbers lettering".split(" "));

export function tokens(text: string | null | undefined): Set<string> {
  return new Set((text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(t => t.length >= 3 && !STOP.has(t)));
}

const num = (v: unknown) => (v == null || v === "" || Number.isNaN(Number(v)) ? null : Number(v));
const near = (a: number | null, b: number | null) => a != null && b != null && Math.abs(a - b) <= 1.5;

/** Shortlist by cached description overlap plus matching year, size and title. */
export function shortlist(collector: CollectorWork, description: string, works: CatalogueWork[], size = SHORTLIST): CatalogueWork[] {
  const needle = tokens(description);
  const year = num(collector.year), h = num(collector.height), w = num(collector.width);
  const title = (collector.title || "").trim().toLowerCase();
  return works.filter(a => a.image_url).map(a => {
    const hay = tokens(a.ai_description);
    let hits = 0;
    for (const t of needle) if (hay.has(t)) hits++;
    let score = needle.size ? (hits / needle.size) * 10 : 0;
    // An undated catalogue record must not fall behind dated ones.
    if (year != null) score += a.year === year ? 0.75 : a.year == null ? 0.4 : 0;
    if ((near(h, a.height) && near(w, a.width)) || (near(h, a.width) && near(w, a.height))) score += 1.5;
    if (title && (a.title || "").trim().toLowerCase() === title) score += 3;
    return { a, score };
  }).sort((x, y) => y.score - x.score || x.a.id.localeCompare(y.a.id)).slice(0, size).map(x => x.a);
}

type Part = { type: "input_text"; text: string } | { type: "input_image"; image_url: string; detail: "auto" | "low" | "high" };

export async function ask(content: Part[], format?: { type: "json_schema"; name: string; strict: true; schema: Record<string, unknown> }): Promise<string> {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    reasoning: { effort: "low" },
    input: [{ role: "user", content }],
    ...(format ? { text: { format } } : {}),
  });
  let text = "";
  for await (const event of stream) if (event.type === "response.output_text.delta") text += event.delta;
  return text;
}

export async function suggestMatches(collector: CollectorWork, works: CatalogueWork[]): Promise<Suggestion[]> {
  if (!works.some(a => a.image_url)) return [];
  const description = await ask([
    { type: "input_text", text: "Describe this single artwork for archival matching. Cover dominant colours, geometry and composition, motifs, frame, any visible text or numbers, and medium cues. 60-120 words. Visual facts only." },
    { type: "input_image", image_url: collector.image_url, detail: "auto" },
  ]);
  const candidates = shortlist(collector, description, works);
  if (!candidates.length) return [];
  const batches: CatalogueWork[][] = [];
  for (let i = 0; i < candidates.length; i += BATCH) batches.push(candidates.slice(i, i + BATCH));
  const results = await Promise.all(batches.map(batch => compare(collector.image_url, batch)));
  return rank(results.flat(), candidates);
}

/** Visually compare one batch; returned candidate numbers refer to the batch's own works. */
async function compare(collectorImage: string, batch: CatalogueWork[]): Promise<{ id: string; confidence: number; reason: string }[]> {
  const content: Part[] = [
    { type: "input_text", text: "The first image is a collector's photograph of an artwork. The numbered images after it are photographs from the artist's own catalogue. For every candidate, judge whether it shows the very same physical artwork as the collector's photograph — not merely a work from the same series. Compare the exact placement of marks, colours and shapes; allow for different lighting, cropping, angle and image quality. Give each candidate a confidence from 0 to 1 and one short sentence of visual evidence." },
    { type: "input_text", text: "Collector's photograph:" },
    { type: "input_image", image_url: collectorImage, detail: "auto" },
  ];
  batch.forEach((a, i) => {
    content.push({ type: "input_text", text: `Candidate ${i + 1}:` });
    content.push({ type: "input_image", image_url: a.image_url!, detail: "auto" });
  });
  const raw = await ask(content, {
    type: "json_schema", name: "artwork_matches", strict: true,
    schema: {
      type: "object", additionalProperties: false, required: ["matches"],
      properties: { matches: { type: "array", items: {
        type: "object", additionalProperties: false, required: ["candidate", "confidence", "reason"],
        properties: { candidate: { type: "integer" }, confidence: { type: "number" }, reason: { type: "string" } },
      } } },
    },
  });
  const matches = JSON.parse(raw).matches as { candidate: number; confidence: number; reason: string }[];
  return (Array.isArray(matches) ? matches : []).filter(m => Number.isInteger(m.candidate) && batch[m.candidate - 1])
    .map(m => ({ id: batch[m.candidate - 1].id, confidence: Number(m.confidence), reason: String(m.reason || "") }));
}

/** Keep only plausible candidates, best first; never more than three. */
export function rank(matches: { id: string; confidence: number; reason: string }[], candidates: CatalogueWork[]): Suggestion[] {
  const byId = new Map(candidates.map(a => [a.id, a]));
  const seen = new Set<string>();
  return matches
    .filter(m => byId.has(m.id) && m.confidence >= MIN_CONFIDENCE)
    .sort((a, b) => b.confidence - a.confidence)
    .filter(m => { if (seen.has(m.id)) return false; seen.add(m.id); return true; })
    .slice(0, MAX_SUGGESTIONS)
    .map(m => {
      const a = byId.get(m.id)!;
      return { artwork_id: a.id, title: a.title, year: a.year, series: a.series, global_artwork_id: a.global_artwork_id, image_url: a.image_url, confidence: Math.min(1, m.confidence), reason: m.reason.slice(0, 300) };
    });
}
