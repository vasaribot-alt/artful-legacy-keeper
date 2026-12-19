// Suggests which works in the signed-in artist's own catalogue look like the
// photograph a collector sent for verification. Suggestions only: nothing is
// stored and nothing is verified here.
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.23.8";
import { corsHeaders } from "../_shared/cors.ts";
import { suggestMatches, type CatalogueWork } from "./match.ts";

const Body = z.object({ request_id: z.string().uuid() });
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization) return json(401, { error: "Sign in to continue." });
    // The caller's own session: row-level security limits every read to their records.
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authorization } } });
    const { data: auth, error: authError } = await db.auth.getUser();
    if (authError || !auth?.user) return json(401, { error: "Sign in to continue." });
    const userId = auth.user.id;

    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json(400, { error: parsed.error.flatten().fieldErrors });

    const { data: request, error: requestError } = await db.from("artwork_identity_requests")
      .select("id,artist_id,status,collector_details").eq("id", parsed.data.request_id).eq("artist_id", userId).eq("status", "pending").maybeSingle();
    if (requestError) throw requestError;
    if (!request) return json(404, { error: "This request is not awaiting your verification." });

    const details = (request.collector_details || {}) as Record<string, string | number | null>;
    const path = details.image_web_path || details.image_path;
    if (!path) return json(400, { error: "The collector did not share a photograph." });
    const publicUrl = (bucket: string, p: string) => db.storage.from(bucket).getPublicUrl(p).data.publicUrl;
    const collectorImage = publicUrl(details.image_web_path ? "artwork-images-web" : "artwork-images", String(path));

    const works: CatalogueWork[] = [];
    for (let offset = 0; ; ) {
      const { data, error } = await db.from("artworks")
        .select("id,title,year,series,medium,height,width,global_artwork_id,ai_description,artwork_images(storage_path,web_storage_path,display_order)")
        .eq("owner_id", userId).eq("role_context", "artist").order("id").range(offset, offset + 499);
      if (error) throw error;
      if (!data.length) break;
      for (const a of data) {
        const image = [...(a.artwork_images || [])].sort((x, y) => (x.display_order ?? 0) - (y.display_order ?? 0))[0];
        works.push({
          id: a.id, title: a.title, year: a.year, series: a.series, medium: a.medium, height: a.height, width: a.width,
          global_artwork_id: a.global_artwork_id, ai_description: a.ai_description,
          image_url: !image ? null : image.web_storage_path ? publicUrl("artwork-images-web", image.web_storage_path) : publicUrl("artwork-images", image.storage_path),
        });
      }
      offset += data.length;
    }

    const suggestions = await suggestMatches({ title: details.title as string | null, year: details.year, height: details.height, width: details.width, image_url: collectorImage }, works);
    return json(200, { suggestions, compared: works.filter(a => a.image_url).length });
  } catch (error) {
    const status = (error as { httpStatus?: number })?.httpStatus;
    console.error("suggest-identity-match failed", (error as Error)?.name, (error as Error)?.message);
    if (status === 402) return json(402, { error: "Photo suggestions are unavailable until AI credits are topped up. You can still search your catalogue." });
    if (status === 429) return json(429, { error: "Photo suggestions are busy. Please try again in a minute." });
    return json(500, { error: "Could not compare the photograph. You can still search your catalogue." });
  }
});
