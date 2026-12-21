import { describe, expect, it } from "vitest";
import { academyLinkUrl, academySignupData, studentSummaryText } from "./academyLink";

describe("academy student link rules", () => {
  it("never shares a student's name unless the student agreed", () => {
    expect(academySignupData("AB12cd34ef", "artist", false)).toEqual({ academy: "ab12cd34ef", academy_share_name: false });
    expect(academySignupData("ab12cd34ef", "artist", true)).toEqual({ academy: "ab12cd34ef", academy_share_name: true });
  });
  it("links only artist accounts, and only when an academy link was used", () => {
    expect(academySignupData("ab12cd34ef", "collector", true)).toEqual({});
    expect(academySignupData("", "artist", true)).toEqual({});
    expect(academySignupData(null, "artist", true)).toEqual({});
  });
  it("tells the academy how many students kept their name private", () => {
    expect(studentSummaryText(0, 0)).toMatch(/No student/);
    expect(studentSummaryText(5, 5)).toBe("5 students have registered through your link.");
    expect(studentSummaryText(5, 3)).toBe("5 students have registered through your link. 2 chose not to share their names.");
    expect(studentSummaryText(1, 0)).toBe("1 student has registered through your link. 1 chose not to share their name.");
  });
  it("builds the academy's own link", () => {
    expect(academyLinkUrl("https://globalartistregistry.org/", "ab12cd34ef")).toBe("https://globalartistregistry.org/academy/ab12cd34ef");
  });
});
