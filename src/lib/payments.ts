import { loadStripe, type Stripe } from "@stripe/stripe-js";

export type StripeEnv = "sandbox" | "live";

const clientToken = import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN as string | undefined;
// Derived from the token prefix. A missing or unknown token is "unconfigured":
// never route to live without a live token.
export const stripeEnvironment: StripeEnv | null = clientToken?.startsWith("pk_test_")
  ? "sandbox"
  : clientToken?.startsWith("pk_live_")
    ? "live"
    : null;

export const PAYMENTS_NOT_READY_MESSAGE =
  "Online donations are not open yet. Please try again soon.";

let stripePromise: Promise<Stripe | null> | null = null;
export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    if (!clientToken || !stripeEnvironment) throw new Error(PAYMENTS_NOT_READY_MESSAGE);
    stripePromise = loadStripe(clientToken);
  }
  return stripePromise;
}

/** The plain message a payment function returned with an error, when there is one. */
export async function functionErrorMessage(error: unknown, fallback = "Please try again."): Promise<string> {
  try {
    const body = await (error as { context?: Response })?.context?.json?.();
    if (body?.message && typeof body.message === "string") return body.message;
  } catch (_e) {
    // no readable message
  }
  return fallback;
}
