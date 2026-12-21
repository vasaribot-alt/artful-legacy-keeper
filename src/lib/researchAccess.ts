import { supabase } from "@/integrations/supabase/client";

export const PURPOSE_MIN = 10;
export const PURPOSE_MAX = 1000;

/** The artist decides on the stated purpose, so a request without one is never sent. */
export function purposeError(purpose: string): string | null {
  const length = purpose.trim().length;
  if (length < PURPOSE_MIN) return "Describe your research purpose so the artist can decide.";
  if (length > PURPOSE_MAX) return `Keep the purpose under ${PURPOSE_MAX} characters.`;
  return null;
}

export function formatGar(number: number | null | undefined): string {
  return number ? `GAR-${String(number).padStart(8, "0")}` : "";
}

export type ResearchAction = "ask" | "waiting" | "open";

/** Only an approval by the artist opens the records; every other state can only ask or wait. */
export function researchAction(status: string | null | undefined): ResearchAction {
  if (status === "approved") return "open";
  if (status === "pending") return "waiting";
  return "ask";
}

/** Protected works are streamed as the protected picture, never linked from storage. */
export function researchImageUrl(img: { image_id: string | null; image_protected: boolean | null; image_bucket: string | null; image_path: string | null }): string | null {
  if (img.image_protected && img.image_id) return `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/protected-artwork-image?image_id=${img.image_id}`;
  const bucket = img.image_bucket, path = img.image_path;
  if (!bucket || !path) return null;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
