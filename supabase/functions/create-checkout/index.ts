// Starts or changes a paid storage plan for the signed-in artist.
// New plan: returns { clientSecret } for the embedded payment form.
// Existing plan: a bigger plan starts at once (the difference is charged),
// a smaller plan starts when the paid month ends.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { upgradeAfterPayment } from "./upgrade.ts";
import { resolveOrCreateCustomer } from "../_shared/stripeCustomer.ts";
import { isAllowedReturnUrl } from "../_shared/gifts.ts";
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
    const returnUrl: string = isAllowedReturnUrl(body.returnUrl)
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

        if (item.price.id === newPrice.id) {
          // Choosing the current plan again drops a waiting smaller plan and keeps the plan running.
          if (scheduleId) await stripe.subscriptionSchedules.release(scheduleId);
          if (sub.cancel_at_period_end) await stripe.subscriptions.update(sub.id, { cancel_at_period_end: false });
          await admin.from("tier_subscriptions")
            .update({ pending_tier_id: null, cancel_at_period_end: false, updated_at: new Date().toISOString() })
            .eq("user_id", user.id);
          return json({ changed: "kept", tier: tier.name });
        }

        if (timing === "next_period") {
          // A smaller plan chosen after stopping means the artist wants to continue: resume before scheduling.
          if (sub.cancel_at_period_end && !scheduleId) {
            await stripe.subscriptions.update(sub.id, { cancel_at_period_end: false });
          }
          const schedule = scheduleId
            ? await stripe.subscriptionSchedules.retrieve(scheduleId)
            : await stripe.subscriptionSchedules.create({ from_subscription: sub.id });
          // The running phase is the one the paid month belongs to; earlier phases are finished.
          const current = schedule.phases.find((p: any) => p.start_date === schedule.current_phase?.start_date)
            ?? schedule.phases[schedule.phases.length - 1];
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
          await admin.from("tier_subscriptions")
            .update({ pending_tier_id: tier.id, cancel_at_period_end: false, updated_at: new Date().toISOString() })
            .eq("user_id", user.id);
          return json({
            changed: "next_period",
            tier: tier.name,
            effective: new Date(current.end_date * 1000).toISOString(),
          });
        }

        // Bigger plan now. Nothing the artist chose earlier (a stop, a waiting smaller plan) is
        // changed unless the payment for the difference succeeds.
        let waitingPriceId: string | null = null;
        if (scheduleId) {
          const schedule = await stripe.subscriptionSchedules.retrieve(scheduleId);
          const next = schedule.phases[schedule.phases.length - 1]?.items?.[0]?.price;
          const nextId = typeof next === "string" ? next : next?.id ?? null;
          waitingPriceId = nextId && nextId !== item.price.id ? nextId : null;
          // A plan controlled by a schedule cannot be changed directly.
          await stripe.subscriptionSchedules.release(scheduleId);
        }
        const paid = await upgradeAfterPayment(
          (params) => stripe.subscriptions.update(sub.id, params), item.id, newPrice.id,
        );
        if (!paid) {
          let restored = !waitingPriceId;
          if (waitingPriceId) {
            try {
              const again = await stripe.subscriptionSchedules.create({ from_subscription: sub.id });
              const current = again.phases[0];
              await stripe.subscriptionSchedules.update(again.id, {
                end_behavior: "release",
                phases: [
                  { items: [{ price: item.price.id, quantity: 1 }], start_date: current.start_date, end_date: current.end_date },
                  { items: [{ price: waitingPriceId, quantity: 1 }] },
                ],
              });
              restored = true;
            } catch (e) {
              console.error("create-checkout: could not restore the waiting smaller plan", e);
              await admin.from("tier_subscriptions").update({ pending_tier_id: null }).eq("user_id", user.id);
            }
          }
          return json({
            error: "payment_required",
            message: restored
              ? "The payment for the bigger plan did not go through, so nothing was changed. Please check your payment method and try again."
              : "The payment for the bigger plan did not go through. Your current plan is unchanged, but the smaller plan that was waiting to start has been cancelled; please choose it again if you still want it.",
          }, 402);
        }
        await stripe.subscriptions.update(sub.id, { cancel_at_period_end: false, metadata });
        await admin.from("tier_subscriptions")
          .update({ pending_tier_id: null, cancel_at_period_end: false, updated_at: new Date().toISOString() })
          .eq("user_id", user.id);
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
