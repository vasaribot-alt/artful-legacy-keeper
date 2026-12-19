import { describe, expect, it } from "vitest";
import { artworkNumber, collectionReference, displayArtworkNumber, formatArtworkNumber, parseArtworkNumber } from "./artworkIdentity";
describe("artist-approved artwork numbering", () => {
  it("uses a temporary collection reference, not a GAWID, before approval", () => {
    const work = { role_context: "collector", global_artwork_id: 101497, canonical_global_artwork_id: null };
    expect(artworkNumber(work)).toBeNull();
    expect(displayArtworkNumber(work)).toBe("Temporary collection reference: COL-00101497");
    expect(work.global_artwork_id).toBe(101497);
  });
  it("uses the artist number after approval without changing the original", () => {
    const work = { role_context: "collector", global_artwork_id: 101497, canonical_global_artwork_id: 100539 };
    expect(artworkNumber(work)).toBe(100539);
    expect(work.global_artwork_id).toBe(101497);
    expect(formatArtworkNumber(artworkNumber(work))).toBe("GAWID-00100539");
    expect(displayArtworkNumber(work)).toBe("GAWID-00100539");
    expect(collectionReference(work.global_artwork_id)).toBe("COL-00101497");
  });
  it("never relabels the artist's catalogue number as a collection reference", () => {
    expect(displayArtworkNumber({ role_context: "artist", global_artwork_id: 100539 })).toBe("GAWID-00100539");
  });
  it("accepts padded GAWID input but rejects invalid numbers", () => {
    expect(parseArtworkNumber("GAWID-00100539")).toBe(100539);
    expect(parseArtworkNumber("100539")).toBe(100539);
    for (const input of ["", "0", "12.5", "-100539", "9999999999", "GAR-100539"]) expect(parseArtworkNumber(input)).toBeNull();
  });
});
