import { compareArtworksByYearDesc, type ArtworkOrderFields } from "./artworkOrder";

export type CollectorOrder = "year" | "artist" | "title";
export interface CollectorArtworkFields extends ArtworkOrderFields {
  title: string;
  artist_name?: string | null;
  artist_nationality?: string | null;
}

export function readCollectorOrder(ownerId: string): CollectorOrder {
  const value = localStorage.getItem(`collectorOrder:${ownerId}`);
  return value === "artist" || value === "title" ? value : "year";
}

export function sortCollectorArtworks<T extends CollectorArtworkFields>(works: readonly T[], order: CollectorOrder): T[] {
  return [...works].sort((a, b) => {
    if (order === "year") return compareArtworksByYearDesc(a, b);
    const left = (order === "artist" ? a.artist_name : a.title)?.trim() || "";
    const right = (order === "artist" ? b.artist_name : b.title)?.trim() || "";
    if (!left && right) return 1;
    if (left && !right) return -1;
    return left.localeCompare(right, undefined, { sensitivity: "base", numeric: true }) || compareArtworksByYearDesc(a, b);
  });
}

export function collectorLabels(work: Pick<CollectorArtworkFields, "title" | "artist_name">, artistFirst: boolean) {
  const artist = work.artist_name?.trim();
  return artistFirst && artist
    ? { primary: artist, secondary: work.title }
    : { primary: work.title, secondary: artist || null };
}