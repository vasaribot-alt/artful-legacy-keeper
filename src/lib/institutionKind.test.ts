import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { hasStudentLink, institutionWording, parseInstitutionKind } from "./institutionKind";

describe("museum and academy accounts", () => {
  it("gives a student link to art academies and universities only", () => {
    expect(hasStudentLink("academy")).toBe(true);
    expect(hasStudentLink("museum")).toBe(false);
  });
  it("treats an unknown kind as an art academy or university", () => {
    expect(parseInstitutionKind("gallery")).toBe("academy");
    expect(parseInstitutionKind(null)).toBe("academy");
    expect(parseInstitutionKind("museum")).toBe("museum");
  });
  it("names each kind in its own words", () => {
    expect(institutionWording("museum").plural).toBe("Museums");
    expect(institutionWording("academy").plural).toBe("Art Academies & Universities");
  });
});
