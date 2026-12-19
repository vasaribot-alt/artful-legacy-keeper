export type ArtworkIdentity = { global_artwork_id?: number | null; canonical_global_artwork_id?: number | null; role_context?: string | null };
export function artworkNumber(work: ArtworkIdentity): number | null {
  return work.canonical_global_artwork_id ?? (work.role_context === "collector" ? null : work.global_artwork_id ?? null);
}
export function collectionReference(number: number | null | undefined): string {
  return number == null ? "" : `COL-${String(number).padStart(8, "0")}`;
}
export function displayArtworkNumber(work: ArtworkIdentity): string {
  return work.role_context === "collector" && work.canonical_global_artwork_id == null
    ? `Temporary collection reference: ${collectionReference(work.global_artwork_id)}`
    : formatArtworkNumber(artworkNumber(work));
}
export function formatArtworkNumber(number: number | null | undefined): string {
  return number == null ? "" : `GAWID-${String(number).padStart(8, "0")}`;
}
export function parseArtworkNumber(value: string): number | null {
  const digits = value.trim().replace(/^GAWID[-\s]*/i, "");
  if (!/^\d{1,10}$/.test(digits)) return null;
  const number = Number(digits);
  return Number.isSafeInteger(number) && number > 0 && number <= 2147483647 ? number : null;
}
