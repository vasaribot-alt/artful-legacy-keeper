export type ArtworkIdentity = { global_artwork_id?: number | null; canonical_global_artwork_id?: number | null };
export function artworkNumber(work: ArtworkIdentity): number | null {
  return work.canonical_global_artwork_id ?? work.global_artwork_id ?? null;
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
