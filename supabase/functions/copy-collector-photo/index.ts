import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { copyAndVerify, sharedPhoto, type PhotoRequest } from "./workflow.ts";
const Body = z.object({ request_id: z.string().uuid() }).strict();
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Use the photograph choice in the artist review." });
  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization) return json(401, { error: "Sign in to continue." });
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authorization } } });
    const { data: auth, error: authError } = await db.auth.getUser();
    if (authError || !auth.user) return json(401, { error: "Sign in to continue." });
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json(400, { error: "Choose a valid artwork request.", fields: parsed.error.flatten().fieldErrors });
    const userId = auth.user.id;
    const { data: request, error: requestError } = await db.from("artwork_identity_requests").select("*").eq("id", parsed.data.request_id).eq("artist_id", userId).eq("status", "pending").maybeSingle();
    if (requestError) throw requestError;
    if (!request) return json(404, { error: "This request is not awaiting your verification." });
    const source = sharedPhoto(request as PhotoRequest, userId);
    const { data: artistRole, error: roleError } = await db.rpc("has_role", { _user_id: userId, _role: "artist" });
    if (roleError || !artistRole) return json(403, { error: "Only the receiving artist may use this photograph." });
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: collectorWork, error: workError } = await admin.from("artworks").select("id").eq("id", request.collector_artwork_id).eq("owner_id", request.collector_id).eq("role_context", "collector").eq("protected_display", false).maybeSingle();
    if (workError) throw workError;
    if (!collectorWork) return json(409, { error: "The collector photograph is no longer available. Verify without copying it." });
    const { data: image, error: imageError } = await admin.from("artwork_images").select("id").eq("artwork_id", collectorWork.id).eq(source.column, source.path).limit(1).maybeSingle();
    if (imageError) throw imageError;
    if (!image) return json(409, { error: "The shared photograph has been removed. Verify without copying it." });
    const { data: photo, error: downloadError } = await admin.storage.from(source.bucket).download(source.path);
    if (downloadError || !photo) return json(409, { error: "Could not retrieve the shared photograph. Verify without copying it." });
    const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
    const extension = extensions[photo.type];
    if (!extension) return json(400, { error: "This photo format cannot be reused here. Add your own photograph instead." });
    const { data: status, error: quotaError } = await db.rpc("get_user_storage_status", { _user_id: userId });
    if (quotaError) throw quotaError;
    if (!status?.length || status[0].used_bytes + photo.size > status[0].quota_bytes) return json(409, { error: "Storage allowance exceeded. Verify without copying the photograph or increase your allowance." });
    const path = `${userId}/collector-photo/${request.id}/${crypto.randomUUID()}.${extension}`;
    const artworkId = await copyAndVerify({
      upload: async () => { const { error } = await admin.storage.from("artwork-images").upload(path, photo, { contentType: photo.type, upsert: false }); if (error) throw new Error("Could not save the photograph. Nothing was verified; please try again."); },
      finish: async () => { const { data, error } = await admin.rpc("finish_collector_photo_verification", { _request_id: request.id, _artist_id: userId, _photo_path: path }); if (error) {
          const failure = new Error(error.code === "P0001" ? error.message : "Could not confirm the photograph was saved. Refresh the request status before trying again.") as Error & { confirmedFailure?: boolean };
          failure.confirmedFailure = /^[0-9A-Z]{5}$/.test(error.code || "");
          throw failure;
        } return data; },
      remove: async () => {
        // A lost completion response may follow a successful commit. Never delete a registered photograph.
        const { data: linked, error: lookupError } = await admin.from("artwork_images").select("id").eq("storage_path", path).limit(1).maybeSingle();
        if (lookupError || linked) return;
        const { error } = await admin.storage.from("artwork-images").remove([path]);
        if (error) console.error("Artist photo copy cleanup failed", request.id);
      },
    });
    return json(200, { artwork_id: artworkId });
  } catch (error) {
    return json(400, { error: error instanceof Error ? error.message : "Could not confirm the photograph was saved. Refresh the request status before trying again." });
  }
});
