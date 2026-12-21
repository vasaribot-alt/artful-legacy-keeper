// Rules for gifts, shared by the gift checkout and the payments webhook.
export type RecurringGiftKind = "monthly" | "collector_access";

// The kind of a recurring gift is decided by the price, never by what the browser sends.
export function giftKindForPrice(priceId: unknown): RecurringGiftKind | null {
  if (typeof priceId !== "string") return null;
  if (priceId === "collector_access_annual") return "collector_access";
  if (/^donation_monthly_\d+$/.test(priceId)) return "monthly";
  return null;
}

const RETURN_HOSTS = ["globalartistregistry.org", "www.globalartistregistry.org", "localhost"];

// After payment the donor may only be sent back to this site or its previews.
export function isAllowedReturnUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.hostname !== "localhost") return false;
    return RETURN_HOSTS.includes(u.hostname) || u.hostname.endsWith(".lovable.app");
  } catch (_e) {
    return false;
  }
}

export function receiptNumber(donation: { id: string; created_at: string }): string {
  return `GARF-${new Date(donation.created_at).getFullYear()}-${String(donation.id).slice(0, 8).toUpperCase()}`;
}

// A gift counts as received only when the money has arrived.
export function giftStatusForPayment(paymentStatus: unknown): "completed" | "pending" {
  return paymentStatus === "unpaid" ? "pending" : "completed";
}
