export interface ArtworkOrderFields {
  id?: string;
  year: number | null;
  created_at?: string | null;
}

/** Newest creation year first, undated works last, then newest record first within a year. */
export function compareArtworksByYearDesc(a: ArtworkOrderFields, b: ArtworkOrderFields): number {
  const aYear = typeof a.year === "number" && Number.isFinite(a.year) ? a.year : null;
  const bYear = typeof b.year === "number" && Number.isFinite(b.year) ? b.year : null;

  if (aYear === null && bYear !== null) return 1;
  if (aYear !== null && bYear === null) return -1;
  if (aYear !== null && bYear !== null && aYear !== bYear) return bYear - aYear;

  const createdOrder = (b.created_at || "").localeCompare(a.created_at || "");
  if (createdOrder !== 0) return createdOrder;
  return (a.id || "").localeCompare(b.id || "");
}

export function sortArtworksByYearDesc<T extends ArtworkOrderFields>(artworks: readonly T[]): T[] {
  return [...artworks].sort(compareArtworksByYearDesc);
}
