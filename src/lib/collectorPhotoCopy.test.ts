import { describe, expect, it, vi } from "vitest";
import { copyAndVerify, sharedPhoto, type PhotoRequest } from "../../supabase/functions/copy-collector-photo/workflow";
const request: PhotoRequest = { id: "request", artist_id: "artist", collector_id: "collector", collector_artwork_id: "c-work", status: "pending", collector_details: { image_path: "c/original.jpg", image_web_path: "c/web.jpg", allow_photo_copy: true } };
describe("collector photograph copying safeguards", () => {
  it("requires explicit permission, including for old requests", () => {
    expect(() => sharedPhoto({ ...request, collector_details: { image_path: "c/original.jpg" } }, "artist")).toThrow(/not permitted/);
    expect(() => sharedPhoto({ ...request, collector_details: { ...request.collector_details, allow_photo_copy: "true" } }, "artist")).toThrow(/not permitted/);
  });
  it("allows only the receiving artist and a pending request", () => {
    expect(() => sharedPhoto(request, "collector")).toThrow(/not awaiting/);
    expect(() => sharedPhoto({ ...request, status: "approved" }, "artist")).toThrow(/not awaiting/);
  });
  it("uses the shared display photograph and requires an available image", () => {
    expect(sharedPhoto(request, "artist")).toEqual({ bucket: "artwork-images-web", path: "c/web.jpg", column: "web_storage_path" });
    expect(() => sharedPhoto({ ...request, collector_details: { allow_photo_copy: true } }, "artist")).toThrow(/No photograph/);
  });
  it("never verifies when uploading the independent copy fails", async () => {
    const finish = vi.fn(), remove = vi.fn();
    await expect(copyAndVerify({ upload: async () => { throw Error("Upload refused"); }, finish, remove })).rejects.toThrow("Upload refused");
    expect(finish).not.toHaveBeenCalled(); expect(remove).not.toHaveBeenCalled();
  });
  it("removes the independent copy when verification fails", async () => {
    const events: string[] = [];
    await expect(copyAndVerify({ upload: async () => { events.push("upload"); }, finish: async () => { events.push("finish"); throw Object.assign(Error("Quota exceeded"), { confirmedFailure: true }); }, remove: async () => { events.push("remove-copy"); } })).rejects.toThrow("Quota exceeded");
    expect(events).toEqual(["upload", "finish", "remove-copy"]);
  });
  it("keeps the independent copy after successful verification", async () => {
    const remove = vi.fn();
    expect(await copyAndVerify({ upload: async () => {}, finish: async () => "new-work", remove })).toBe("new-work");
    expect(remove).not.toHaveBeenCalled();
  });
  it("retains the upload when a completion response is lost", async () => {
    const remove = vi.fn();
    await expect(copyAndVerify({ upload: async () => {}, finish: async () => { throw Error("Network interrupted after commit"); }, remove })).rejects.toThrow(/Network interrupted/);
    expect(remove).not.toHaveBeenCalled();
  });

});
