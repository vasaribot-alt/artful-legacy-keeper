import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { storage: { from: (b: string) => ({ getPublicUrl: (p: string) => ({ data: { publicUrl: `https://cdn.test/${b}/${p}` } }) }) } } }));
import { formatGar, purposeError, researchAction, researchImageUrl } from "./researchAccess";

describe("university research access rules", () => {
  it("requires a stated research purpose before asking an artist", () => {
    expect(purposeError("")).not.toBeNull();
    expect(purposeError("   thesis ")).not.toBeNull();
    expect(purposeError("x".repeat(1001))).not.toBeNull();
    expect(purposeError("Doctoral research on Nordic painting")).toBeNull();
  });
  it("opens an artist's records only after the artist approved", () => {
    expect(researchAction("approved")).toBe("open");
    expect(researchAction("pending")).toBe("waiting");
    for (const status of [null, undefined, "declined", "revoked"]) expect(researchAction(status)).toBe("ask");
  });
  it("formats artist numbers and leaves missing pictures empty", () => {
    expect(formatGar(100005)).toBe("GAR-00100005");
    const none = { image_id: null, image_protected: false, image_bucket: null, image_path: null };
    expect(researchImageUrl(none)).toBeNull();
    expect(researchImageUrl({ ...none, image_id: "i", image_bucket: "artwork-images-web", image_path: "a/b.jpg" })).toBe("https://cdn.test/artwork-images-web/a/b.jpg");
  });
  it("shows a protected work only through the protected picture route", () => {
    const url = researchImageUrl({ image_id: "img-1", image_protected: true, image_bucket: null, image_path: null });
    expect(url).toContain("/functions/v1/protected-artwork-image?image_id=img-1");
    expect(url).not.toContain("cdn.test");
  });
});
