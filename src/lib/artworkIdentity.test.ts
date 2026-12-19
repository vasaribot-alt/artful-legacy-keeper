import { describe, expect, it } from "vitest";
import { artworkNumber, formatArtworkNumber, parseArtworkNumber } from "./artworkIdentity";
describe("artist-approved artwork numbering", () => {
  it("keeps the collector number before approval", () => {
    expect(artworkNumber({ global_artwork_id: 101497, canonical_global_artwork_id: null })).toBe(101497);
  });
  it("uses the artist number after approval without changing the original", () => {
    const work = { global_artwork_id: 101497, canonical_global_artwork_id: 100539 };
    expect(artworkNumber(work)).toBe(100539);
    expect(work.global_artwork_id).toBe(101497);
    expect(formatArtworkNumber(artworkNumber(work))).toBe("GAWID-00100539");
  });
  it("accepts padded GAWID input but rejects invalid numbers", () => {
    expect(parseArtworkNumber("GAWID-00100539")).toBe(100539);
    expect(parseArtworkNumber("100539")).toBe(100539);
    for (const input of ["", "0", "12.5", "-100539", "9999999999", "GAR-100539"]) expect(parseArtworkNumber(input)).toBeNull();
  });
});
