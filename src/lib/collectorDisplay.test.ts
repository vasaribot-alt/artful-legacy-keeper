import { describe, expect, it } from "vitest";
import { collectorLabels, readCollectorOrder, sortCollectorArtworks } from "./collectorDisplay";

const works = [
  { id: "1", title: "Zebra", artist_name: "Alice", year: 2000 },
  { id: "2", title: "Apple", artist_name: "Zoe", year: 2026 },
  { id: "3", title: "Cloud", artist_name: null, year: null },
];
describe("collector display", () => {
  it("orders by artist name, placing unnamed artists last", () => {
    expect(sortCollectorArtworks(works, "artist").map(w => w.id)).toEqual(["1", "2", "3"]);
  });
  it("orders by artwork title", () => {
    expect(sortCollectorArtworks(works, "title").map(w => w.id)).toEqual(["2", "3", "1"]);
  });
  it("retains newest-year-first with undated works last", () => {
    expect(sortCollectorArtworks(works, "year").map(w => w.id)).toEqual(["2", "1", "3"]);
  });
  it("makes artist primary when artist ordering is selected", () => {
    expect(collectorLabels(works[0], true)).toEqual({ primary: "Alice", secondary: "Zebra" });
    expect(collectorLabels(works[0], false)).toEqual({ primary: "Zebra", secondary: "Alice" });
  });
  it("falls back to title when artist is missing", () => {
    expect(collectorLabels(works[2], true)).toEqual({ primary: "Cloud", secondary: null });
  });
  it("keeps display preferences separate between owners", () => {
    localStorage.setItem("collectorOrder:owner-a", "artist");
    expect(readCollectorOrder("owner-a")).toBe("artist");
    expect(readCollectorOrder("owner-b")).toBe("year");
    localStorage.removeItem("collectorOrder:owner-a");
  });
});