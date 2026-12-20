import { supabase } from "@/integrations/supabase/client";

export type BulkWork = { id: string; title: string; artist_name?: string | null; canonical_global_artwork_id?: number | null };
export type IdentityArtist = { user_id: string; full_name: string; global_artist_id: number };
export type ArtistGroup = { key: string; name: string; works: BulkWork[]; artists: IdentityArtist[] };
export type BulkPlan = { groups: ArtistGroup[]; verified: BulkWork[]; pending: BulkWork[]; unnamed: BulkWork[] };
export type BulkResult = { sent: BulkWork[]; failed: { work: BulkWork; message: string }[] };

// Keep UUID filters well below the gateway's URL-size limit.
const CHUNK = 50;

export const artistKey = (name: string | null | undefined) => (name || "").trim().toLowerCase();

/** The artist a group goes to: the collector's choice, or the only same-name artist. Never a guess between several. */
export function chosenArtist(group: ArtistGroup, choices: Record<string, string>): string {
  const choice = choices[group.key];
  if (choice === "none") return "";
  if (choice && group.artists.some(a => a.user_id === choice)) return choice;
  return group.artists.length === 1 ? group.artists[0].user_id : "";
}

/** Sorts the selected collector works into those that can be sent, grouped by artist name, and those left out. */
export async function planBulkVerification(works: BulkWork[], collectorId: string): Promise<BulkPlan> {
  const status = new Map<string, string>();
  for (let offset = 0; offset < works.length; offset += CHUNK) {
    const ids = works.slice(offset, offset + CHUNK).map(w => w.id);
    const { data, error } = await supabase.from("artwork_identity_requests").select("collector_artwork_id,status")
      .eq("collector_id", collectorId).in("collector_artwork_id", ids);
    if (error) throw error;
    for (const row of data || []) status.set(row.collector_artwork_id, row.status);
  }
  const plan: BulkPlan = { groups: [], verified: [], pending: [], unnamed: [] };
  const byName = new Map<string, ArtistGroup>();
  for (const work of works) {
    const state = status.get(work.id);
    if (work.canonical_global_artwork_id != null || state === "approved") plan.verified.push(work);
    else if (state === "pending") plan.pending.push(work);
    else if (!artistKey(work.artist_name)) plan.unnamed.push(work);
    else {
      const key = artistKey(work.artist_name);
      const group = byName.get(key) || { key, name: (work.artist_name || "").trim(), works: [], artists: [] };
      group.works.push(work);
      byName.set(key, group);
    }
  }
  for (const group of byName.values()) {
    const { data, error } = await supabase.rpc("find_identity_artists", { _collector_artwork_id: group.works[0].id });
    if (error) throw error;
    group.artists = (data || []) as IdentityArtist[];
    plan.groups.push(group);
  }
  plan.groups.sort((a, b) => a.name.localeCompare(b.name));
  return plan;
}

/** Sends each work on its own, so one refusal never stops or hides the others. */
export async function sendBulkVerification(
  groups: ArtistGroup[], choices: Record<string, string>, shareName: boolean, onProgress?: (done: number) => void, allowPhotoCopy = false,
): Promise<BulkResult> {
  const result: BulkResult = { sent: [], failed: [] };
  let done = 0;
  for (const group of groups) {
    const artist = chosenArtist(group, choices);
    if (!artist) continue;
    for (const work of group.works) {
      try {
        const { error } = await supabase.rpc("send_collector_verification_with_photo", {
          _collector_artwork_id: work.id, _artist_id: artist, _share_name: shareName, _provenance: "", _allow_photo_copy: allowPhotoCopy,
        });
        if (error) result.failed.push({ work, message: error.message }); else result.sent.push(work);
      } catch (e) {
        result.failed.push({ work, message: e instanceof Error ? e.message : "The connection was interrupted." });
      }
      onProgress?.(++done);
    }
  }
  return result;
}
