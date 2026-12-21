import { describe, expect, it, vi } from "vitest";
import { upgradeAfterPayment } from "../../supabase/functions/create-checkout/upgrade";

describe("bigger storage plan requires payment", () => {
  it("keeps the old plan when payment is incomplete", async () => {
    const update = vi.fn().mockResolvedValue({ pending_update: { expires_at: 123 } });
    expect(await upgradeAfterPayment(update, "item", "estate")).toBe(false);
    expect(update).toHaveBeenCalledWith({
      items: [{ id: "item", price: "estate" }],
      proration_behavior: "always_invoice",
      payment_behavior: "pending_if_incomplete",
    });
  });

  it("confirms the bigger plan when payment completes", async () => {
    expect(await upgradeAfterPayment(vi.fn().mockResolvedValue({ pending_update: null }), "item", "estate")).toBe(true);
  });

  it("does not confirm an upgrade after a payment service failure", async () => {
    await expect(upgradeAfterPayment(vi.fn().mockRejectedValue(new Error("declined")), "item", "estate")).rejects.toThrow("declined");
  });
});