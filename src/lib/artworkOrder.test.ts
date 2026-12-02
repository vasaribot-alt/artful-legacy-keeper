import { describe, expect, it } from "vitest";
import { sortArtworksByYearDesc } from "./artworkOrder";

describe("sortArtworksByYearDesc", () => {
  it("puts 2026 first and every older creation year below it", () => {
    const sorted = sortArtworksByYearDesc([
      { id: "older", year: 2019 },
      { id: "newest", year: 2026 },
      { id: "middle", year: 2024 },
      { id: "oldest", year: 1998 },
    ]);

    expect(sorted.map((artwork) => artwork.year)).toEqual([2026, 2024, 2019, 1998]);
  });

  it("keeps works without a creation year after all dated works", () => {
    const sorted = sortArtworksByYearDesc([
      { id: "undated", year: null },
      { id: "dated", year: 2026 },
    ]);

    expect(sorted.map((artwork) => artwork.id)).toEqual(["dated", "undated"]);
  });

  it("uses the newest record first when works share a creation year", () => {
    const sorted = sortArtworksByYearDesc([
      { id: "first-added", year: 2026, created_at: "2026-01-01T10:00:00Z" },
      { id: "last-added", year: 2026, created_at: "2026-02-01T10:00:00Z" },
    ]);

    expect(sorted.map((artwork) => artwork.id)).toEqual(["last-added", "first-added"]);
  });

  it("does not change the source array", () => {
    const artworks = [{ id: "old", year: 2020 }, { id: "new", year: 2026 }];
    sortArtworksByYearDesc(artworks);
    expect(artworks.map((artwork) => artwork.id)).toEqual(["old", "new"]);
  });
});
