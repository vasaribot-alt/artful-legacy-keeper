import { supabase } from "@/integrations/supabase/client";

export type InstitutionKind = "academy" | "museum";

export const INSTITUTION_KINDS: InstitutionKind[] = ["academy", "museum"];

/** Anything that is not clearly a museum is treated as an art academy or university, the original kind. */
export function parseInstitutionKind(value: string | null | undefined): InstitutionKind {
  return value === "museum" ? "museum" : "academy";
}

const WORDING: Record<InstitutionKind, { plural: string; a: string; the: string; example: string; city: string; country: string }> = {
  academy: { plural: "Art Academies & Universities", a: "an art academy or university", the: "art academy or university", example: "Barcelona Academy of Art", city: "Barcelona", country: "Spain" },
  museum: { plural: "Museums", a: "a museum", the: "museum", example: "National Museum", city: "Oslo", country: "Norway" },
};

export function institutionWording(kind: string | null | undefined) {
  return WORDING[parseInstitutionKind(kind)];
}

/** Student links belong to art academies and universities only; a museum never collects a student list. */
export function hasStudentLink(kind: string | null | undefined): boolean {
  return parseInstitutionKind(kind) === "academy";
}

/** The institution this account registered, or the first one it was added to as an employee. */
export async function fetchMyInstitution(userId: string) {
  const own = await supabase.from("institutions").select("*").eq("owner_id", userId).maybeSingle();
  if (own.error) throw own.error;
  if (own.data) return own.data;
  const member = await supabase.from("institution_members").select("institution_id").eq("user_id", userId).order("added_at").limit(1).maybeSingle();
  if (member.error) throw member.error;
  if (!member.data) return null;
  const inst = await supabase.from("institutions").select("*").eq("id", member.data.institution_id).maybeSingle();
  if (inst.error) throw inst.error;
  return inst.data;
}
