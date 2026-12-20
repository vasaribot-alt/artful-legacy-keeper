export type PhotoRequest = { id: string; artist_id: string; collector_id: string; collector_artwork_id: string; status: string; collector_details: Record<string, unknown> };
export function sharedPhoto(request: PhotoRequest, artistId: string) {
  if (request.artist_id !== artistId || request.status !== "pending") throw new Error("This request is not awaiting your verification.");
  const d = request.collector_details;
  if (d.allow_photo_copy !== true) throw new Error("The collector has not permitted photo copying. You can verify without copying it.");
  const web = typeof d.image_web_path === "string" && d.image_web_path;
  const original = typeof d.image_path === "string" && d.image_path;
  if (!web && !original) throw new Error("No photograph was shared.");
  return { bucket: web ? "artwork-images-web" : "artwork-images", path: String(web || original), column: web ? "web_storage_path" : "storage_path" };
}

// Upload first; complete verification and register the photo together in one transaction.
// If completion fails, discard only the independently uploaded artist copy.
export async function copyAndVerify(ops: {
  upload: () => Promise<void>; finish: () => Promise<string>; remove: () => Promise<void>;
}): Promise<string> {
  await ops.upload();
  try { return await ops.finish(); }
  catch (error) {
    // Only an explicit database rejection proves the transaction did not commit.
    // Lost responses must retain the upload rather than risk deleting a committed photo.
    if ((error as { confirmedFailure?: boolean })?.confirmedFailure === true) await ops.remove();
    throw error;
  }
}
