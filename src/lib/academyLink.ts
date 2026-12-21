/** Address an academy gives its students; the code identifies the academy, never a student. */
export function academyLinkUrl(origin: string, code: string): string {
  return `${origin.replace(/\/$/, "")}/academy/${encodeURIComponent(code)}`;
}

/**
 * Sign-up details recorded for an academy link. Only artist accounts are linked,
 * and the student's name is shared only when they ticked the box themselves.
 */
export function academySignupData(code: string | null | undefined, role: string, shareName: boolean): { academy?: string; academy_share_name?: boolean } {
  const clean = (code ?? "").trim().toLowerCase();
  if (!clean || role !== "artist") return {};
  return { academy: clean, academy_share_name: shareName === true };
}

/** What the academy reads above its student list. */
export function studentSummaryText(total: number, named: number): string {
  if (total === 0) return "No student has registered through your link yet.";
  const unnamed = total - named;
  const base = `${total} ${total === 1 ? "student has" : "students have"} registered through your link.`;
  return unnamed > 0 ? `${base} ${unnamed} chose not to share ${unnamed === 1 ? "their name" : "their names"}.` : base;
}
