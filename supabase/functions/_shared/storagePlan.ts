// Rules for paid storage plans, shared by checkout and the payments webhook.
export const PAID_STORAGE_SLUGS = ["pro", "archive", "estate"] as const;
export type PaidStorageSlug = (typeof PAID_STORAGE_SLUGS)[number];
export const STORAGE_KIND = "storage_tier";

export function isPaidStorageSlug(slug: unknown): slug is PaidStorageSlug {
  return typeof slug === "string" && (PAID_STORAGE_SLUGS as readonly string[]).includes(slug);
}

export function storagePriceId(slug: PaidStorageSlug): string {
  return `storage_${slug}_monthly`;
}

export function slugFromStoragePriceId(priceId: unknown): PaidStorageSlug | null {
  if (typeof priceId !== "string") return null;
  const m = /^storage_([a-z]+)_monthly$/.exec(priceId);
  return m && isPaidStorageSlug(m[1]) ? m[1] : null;
}

// A plan keeps its storage while the subscription is running. A plan the artist
// has stopped stays "active" until the paid month ends, then becomes "canceled".
export function planGrantsStorage(status: string): boolean {
  return status === "active" || status === "trialing" || status === "past_due";
}

// Bigger plan: starts at once, the artist pays the difference.
// Smaller plan: starts when the paid month ends.
export function planChangeTiming(currentMonthlyPrice: number, newMonthlyPrice: number): "now" | "next_period" | "same" {
  if (newMonthlyPrice > currentMonthlyPrice) return "now";
  if (newMonthlyPrice < currentMonthlyPrice) return "next_period";
  return "same";
}
