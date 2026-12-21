import { describe, expect, it } from "vitest";
import { giftKindForPrice, giftStatusForPayment, isAllowedReturnUrl } from "../../supabase/functions/_shared/gifts";
import { countsAsRaised, giftMessage, isRunning, storagePlanMessage } from "@/lib/planStatus";

describe("the kind of a recurring gift follows its price", () => {
  it("recognises the annual collector gift and monthly gifts", () => {
    expect(giftKindForPrice("collector_access_annual")).toBe("collector_access");
    expect(giftKindForPrice("donation_monthly_25")).toBe("monthly");
  });
  it("refuses storage plans and unknown prices as gifts", () => {
    expect(giftKindForPrice("storage_pro_monthly")).toBeNull();
    expect(giftKindForPrice("something_else")).toBeNull();
    expect(giftKindForPrice(undefined)).toBeNull();
  });
});

describe("a gift counts only when the money has arrived", () => {
  it("waits for a delayed bank payment", () => {
    expect(giftStatusForPayment("unpaid")).toBe("pending");
    expect(giftStatusForPayment("paid")).toBe("completed");
  });
  it("keeps test, pending and refunded gifts out of the money raised", () => {
    expect(countsAsRaised({ status: "completed", environment: "live" })).toBe(true);
    expect(countsAsRaised({ status: "completed", environment: "sandbox" })).toBe(false);
    expect(countsAsRaised({ status: "pending", environment: "live" })).toBe(false);
    expect(countsAsRaised({ status: "refunded", environment: "live" })).toBe(false);
  });
});

describe("after payment people return only to this site", () => {
  it("accepts the site and its previews", () => {
    expect(isAllowedReturnUrl("https://globalartistregistry.org/donate/thanks?session_id={CHECKOUT_SESSION_ID}")).toBe(true);
    expect(isAllowedReturnUrl("https://id-preview--abc.lovable.app/storage-tiers")).toBe(true);
  });
  it("refuses other sites", () => {
    expect(isAllowedReturnUrl("https://evil.example/steal")).toBe(false);
    expect(isAllowedReturnUrl("https://globalartistregistry.org.evil.example/")).toBe(false);
    expect(isAllowedReturnUrl(undefined)).toBe(false);
  });
});

describe("storage plan rules", () => {
  const end = "2027-01-21T10:00:00Z";
  it("a stopped plan runs to the end of the paid month, then returns to Free", () => {
    const stopped = { status: "active", cancel_at_period_end: true, current_period_end: end };
    expect(isRunning(stopped)).toBe(true);
    expect(storagePlanMessage(stopped, "Pro")).toContain("until 21 January 2027");
    expect(storagePlanMessage(stopped, "Pro")).toContain("returns to Free");
  });
  it("a smaller plan waits until the paid month ends", () => {
    const p = { status: "active", cancel_at_period_end: false, current_period_end: end };
    expect(storagePlanMessage(p, "Archive", "Pro")).toBe("Archive runs until 21 January 2027; then Pro starts.");
  });
  it("a failed payment keeps the plan while it is retried", () => {
    const p = { status: "past_due", cancel_at_period_end: false, current_period_end: end };
    expect(isRunning(p)).toBe(true);
    expect(storagePlanMessage(p, "Pro")).toContain("being tried again");
  });
  it("an ended plan is on Free and files are kept", () => {
    const p = { status: "canceled", cancel_at_period_end: false, current_period_end: end };
    expect(isRunning(p)).toBe(false);
    expect(storagePlanMessage(p, "Pro")).toContain("files are kept");
  });
  it("a stopped gift takes no further payments", () => {
    expect(giftMessage({ status: "active", cancel_at_period_end: true, current_period_end: end })).toContain("No further payments");
  });
});
