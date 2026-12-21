// Starts or changes a paid storage plan for the signed-in artist.
// New plan: returns { clientSecret } for the embedded payment form.
// Existing plan: a bigger plan starts at once (the difference is charged),
// a smaller plan starts when the paid month ends.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { upgradeAfterPayment } from "./upgrade.ts";
import {
  STORAGE_KIND,
  isPaidStorageSlug,
  planChangeTiming,
  planGrantsStorage,
  storagePriceId,
} from "../_shared/storagePlan.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function resolveOrCreateCustomer(
  stripe: ReturnType<typeof createStripeClient>,
  options: { email?: string; userId?: string },
): Promise<string> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) {
    throw new Error("Invalid userId");
  }
  if (options.userId) {
    const found = await stripe.customers.search({
      query: `metadata['userId']:'${options.userId}'`,
      limit: 1,
    });
    if (found.data.length) return found.data[0].id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    if (existing.data.length) {
      const customer = existing.data[0];
      if (options.userId && customer.metadata?.userId !== options.userId) {
        await stripe.customers.update(customer.id, {
          metadata: { ...customer.metadata, userId: options.userId },
        });
      }
      return customer.id;
    }
  }
  const created = await stripe.customers.create({
    ...(options.email && { email: options.email }),
    ...(options.userId && { metadata: { userId: options.userId } }),
  });
  return created.id;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "unauthenticated" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) return json({ error: "unauthenticated" }, 401);
    const user = userData.user;

    const body = await req.json().catch(() => ({}));
    if (body.environment !== "live" && body.environment !== "sandbox") {
      return json({ error: "payments_not_active" }, 400);
    }
    const env: StripeEnv = body.environment;
    const slug = body.tier_slug;
    if (!isPaidStorageSlug(slug)) return json({ error: "invalid_tier" }, 400);
    const returnUrl: string = typeof body.returnUrl === "string" && body.returnUrl
      ? body.returnUrl
      : "https://globalartistregistry.org/storage-tiers?checkout=success";

    const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: tiers } = await admin
      .from("storage_tiers")
      .select("id, slug, name, monthly_price_eur")
      .eq("is_active", true);
    const tier = tiers?.find((t) => t.slug === slug);
    if (!tier) return json({ error: "tier_not_found" }, 404);

    const stripe = createStripeClient(env);
    const prices = await stripe.prices.list({ lookup_keys: [storagePriceId(slug)] });
    if (!prices.data.length) return json({ error: "tier_not_configured" }, 503);
    const newPrice = prices.data[0];
    const metadata = { userId: user.id, kind: STORAGE_KIND, tier_slug: slug };

    const { data: existing } = await admin
      .from("tier_subscriptions")
      .select("tier_id, stripe_subscription_id, status")
      .eq("user_id", user.id)
      .maybeSingle();

    if (existing?.stripe_subscription_id && planGrantsStorage(existing.status)) {
      // The stored subscription may belong to the other payment environment.
      let sub: any = null;
      try {
        sub = await stripe.subscriptions.retrieve(existing.stripe_subscription_id);
      } catch (_e) {
        sub = null;
      }
      if (sub && planGrantsStorage(sub.status)) {
        const item = sub.items.data[0];
        const currentTier = tiers?.find((t) => t.id === existing.tier_id);
        const timing = planChangeTiming(
          Number(currentTier?.monthly_price_eur ?? (item.price.unit_amount ?? 0) / 100),
          Number(tier.monthly_price_eur),
        );
        const scheduleId: string | null = typeof sub.schedule === "string" ? sub.schedule : sub.schedule?.id ?? null;

        if (timing === "same" && item.price.id === newPrice.id) {
          return json({ error: "already_on_plan" }, 409);
        }

        if (timing === "next_period") {
          const schedule = scheduleId
            ? await stripe.subscriptionSchedules.retrieve(scheduleId)
            : await stripe.subscriptionSchedules.create({ from_subscription: sub.id });
          const current = schedule.phases[0];
          await stripe.subscriptionSchedules.update(schedule.id, {
            end_behavior: "release",
            phases: [
              {
                items: [{ price: item.price.id, quantity: 1 }],
                start_date: current.start_date,
                end_date: current.end_date,
              },
              { items: [{ price: newPrice.id, quantity: 1 }] },
            ],
          });
          return json({
            changed: "next_period",
            tier: tier.name,
            effective: new Date(current.end_date * 1000).toISOString(),
          });
        }

        // Bigger plan now: drop any waiting smaller plan, then charge the difference.
        if (scheduleId) await stripe.subscriptionSchedules.release(scheduleId);
        await stripe.subscriptions.update(sub.id, {
          cancel_at_period_end: false,
          metadata,
        });
        const paid = await upgradeAfterPayment(
          (params) => stripe.subscriptions.update(sub.id, params), item.id, newPrice.id,
        );
        if (!paid) {
          return json({ error: "payment_required", message: "The upgrade is waiting for payment. Your current storage plan remains unchanged. Please check your payment method and try again." }, 402);
        }
        return json({ changed: "now", tier: tier.name });
      }
    }

    const customerId = await resolveOrCreateCustomer(stripe, { email: user.email, userId: user.id });
    const session = await stripe.checkout.sessions.create({
      line_items: [{ price: newPrice.id, quantity: 1 }],
      mode: "subscription",
      ui_mode: "embedded_page",
      return_url: returnUrl,
      customer: customerId,
      managed_payments: { enabled: true },
      metadata: { ...metadata, managed_payments: "true" },
      subscription_data: { metadata },
    } as any);

    return json({ clientSecret: session.client_secret });
  } catch (err) {
    console.error("create-checkout error", err);
    return json({ error: "internal_error", message: String((err as Error)?.message || err) }, 500);
  }
});
