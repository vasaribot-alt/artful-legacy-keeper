// Gift checkout: a one-off gift of any amount, a monthly gift, or the annual collector gift.
// Anyone can give. A signed-in donor's gift is linked to their account.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://esm.sh/zod@3.23.8";
import { createStripeClient } from "../_shared/stripe.ts";
import { resolveOrCreateCustomer } from "../_shared/stripeCustomer.ts";
import { giftKindForPrice, isAllowedReturnUrl } from "../_shared/gifts.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const Body = z.object({
  environment: z.enum(["sandbox", "live"]),
  priceId: z.string().regex(/^[a-zA-Z0-9_-]+$/).optional(),
  amountCents: z.number().int().min(100).max(100_000_000).optional(),
  email: z.string().email().max(254).optional(),
  returnUrl: z.string().max(500).optional(),
}).refine((b) => Boolean(b.priceId) !== Boolean(b.amountCents), {
  message: "Provide either priceId or amountCents",
});

const GIFT_DESCRIPTION: Record<string, string> = {
  monthly: "Monthly gift to the Global Artist Registry Foundation (Dutch stichting). Donations are gifts and not subject to VAT.",
  collector_access: "Annual gift to the Global Artist Registry Foundation (Dutch stichting). Donations are gifts and not subject to VAT.",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) {
      return json({ error: "Invalid request", fields: parsed.error.flatten().fieldErrors }, 400);
    }
    const body = parsed.data;
    const env = body.environment;
    const returnUrl = isAllowedReturnUrl(body.returnUrl)
      ? body.returnUrl
      : "https://globalartistregistry.org/donate/thanks?session_id={CHECKOUT_SESSION_ID}";

    // A signed-in donor is recognised from their session; guests give without an account.
    let userId: string | undefined;
    let customerEmail: string | undefined = body.email;
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_ANON_KEY")!,
        { global: { headers: { Authorization: authHeader } } },
      );
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        userId = data.user.id;
        customerEmail = data.user.email || customerEmail;
      }
    }

    const stripe = createStripeClient(env);
    // A signed-in donor always uses the same payment customer, so their gifts can be found later.
    const customerId = userId
      ? await resolveOrCreateCustomer(stripe, { email: customerEmail, userId })
      : undefined;
    const who = customerId
      ? { customer: customerId }
      : customerEmail ? { customer_email: customerEmail } : {};

    let sessionPayload: any;

    if (body.priceId) {
      // The kind of gift follows the price; the browser cannot choose it.
      const kind = giftKindForPrice(body.priceId);
      if (!kind) return json({ error: "Price not found" }, 404);
      if (kind === "collector_access") {
        if (!userId) return json({ error: "Please sign in first" }, 401);
        const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
        const { data: running } = await admin.rpc("has_collector_access", { _user_id: userId, _env: env });
        if (running) return json({ error: "already_giving", message: "Your annual gift is already running." }, 409);
      }
      const prices = await stripe.prices.list({ lookup_keys: [body.priceId] });
      if (!prices.data.length || prices.data[0].type !== "recurring") return json({ error: "Price not found" }, 404);
      const metadata = { kind, ...(userId && { userId }) };
      sessionPayload = {
        line_items: [{ price: prices.data[0].id, quantity: 1 }],
        mode: "subscription",
        ui_mode: "embedded_page",
        return_url: returnUrl,
        ...who,
        metadata,
        subscription_data: { metadata, description: GIFT_DESCRIPTION[kind] },
      };
    } else {
      sessionPayload = {
        line_items: [{
          price_data: {
            currency: "eur",
            product_data: { name: "Donation to the Global Artist Registry Foundation" },
            unit_amount: body.amountCents!,
          },
          quantity: 1,
        }],
        mode: "payment",
        ui_mode: "embedded_page",
        return_url: returnUrl,
        // Shown as the description of the payment in the payments overview.
        payment_intent_data: { description: "Donation to the Global Artist Registry Foundation" },
        ...who,
        metadata: { kind: "one_off", ...(userId && { userId }) },
      };
    }

    const session = await stripe.checkout.sessions.create(sessionPayload);
    return json({ clientSecret: session.client_secret });
  } catch (err) {
    console.error("create-donation-checkout error", err);
    return json({ error: String((err as Error)?.message || err) }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
