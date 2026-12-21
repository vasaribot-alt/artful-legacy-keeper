// Keep the current price until Stripe successfully collects the upgrade invoice.
export async function upgradeAfterPayment(
  update: (params: {
    items: { id: string; price: string }[];
    proration_behavior: "always_invoice";
    payment_behavior: "pending_if_incomplete";
  }) => Promise<{ pending_update?: unknown }>,
  itemId: string,
  priceId: string,
): Promise<boolean> {
  const result = await update({
    items: [{ id: itemId, price: priceId }],
    proration_behavior: "always_invoice",
    payment_behavior: "pending_if_incomplete",
  });
  return !result.pending_update;
}