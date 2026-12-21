// Webhook for built-in payments (donations + collector access subscriptions).
// Stripe sends events here at /payments-webhook?env=sandbox|live
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { type StripeEnv, verifyWebhook } from "../_shared/stripe.ts";
import { STORAGE_KIND, planGrantsStorage, slugFromStoragePriceId } from "../_shared/storagePlan.ts";

let _supabase: ReturnType<typeof createClient> | null = null;
function getSupabase() {
  if (!_supabase) {
    _supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
  }
  return _supabase;
}

function kindFromMetadata(meta: Record<string, string> | undefined, fallback: string): string {
  return meta?.kind || fallback;
}

async function handleCheckoutCompleted(session: any, env: StripeEnv) {
  const userId: string | null = session.metadata?.userId || null;
  const kind = kindFromMetadata(session.metadata, session.mode === "subscription" ? "monthly" : "one_off");
  const amountCents = session.amount_total ?? null;

  if (session.mode === "payment" && kind !== STORAGE_KIND) {
    // One-off donation
    await getSupabase().from("donations").upsert(
      {
        user_id: userId,
        email: session.customer_details?.email || session.customer_email || null,
        donor_name: session.customer_details?.name || null,
        amount_cents: amountCents,
        currency: (session.currency || "eur").toLowerCase(),
        kind,
        stripe_session_id: session.id,
        stripe_payment_intent_id: session.payment_intent || null,
        stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
        status: "completed",
        environment: env,
      },
      { onConflict: "stripe_session_id" },
    );
  }
  // Subscription mode is handled by customer.subscription.* events
}

function isStorageSubscription(sub: any): boolean {
  const price = sub.items?.data?.[0]?.price;
  return sub.metadata?.kind === STORAGE_KIND || slugFromStoragePriceId(price?.lookup_key) !== null;
}

// Test payments must never change real storage once real payments are switched on:
// preview and the published site share one database.
function storageEventApplies(env: StripeEnv): boolean {
  return env === "live" || !Deno.env.get("STRIPE_LIVE_API_KEY");
}

async function tierIdForSlug(slug: string): Promise<string | null> {
  const { data } = await getSupabase().from("storage_tiers").select("id").eq("slug", slug).maybeSingle();
  return (data as { id: string } | null)?.id ?? null;
}

// Storage plan: the artist's storage follows the running subscription.
// A stopped plan stays active until the paid month ends; then storage returns to Free.
// Files are never deleted; the existing upload check pauses new uploads over the limit.
async function handleStorageSubscription(sub: any, env: StripeEnv, deleted: boolean) {
  if (!storageEventApplies(env)) {
    console.log("payments-webhook: test storage event ignored, live payments are on", sub.id);
    return;
  }
  const userId = sub.metadata?.userId;
  if (!userId) {
    console.warn("storage subscription has no userId metadata", sub.id);
    return;
  }
  const db = getSupabase();
  const item = sub.items?.data?.[0];
  const slug = slugFromStoragePriceId(item?.price?.lookup_key) ?? sub.metadata?.tier_slug;
  const tierId = slug ? await tierIdForSlug(slug) : null;
  const freeId = await tierIdForSlug("free");
  if (!tierId || !freeId) {
    console.error("storage subscription: tier not found", sub.id, slug);
    return;
  }

  const { data: row } = await db
    .from("tier_subscriptions")
    .select("stripe_subscription_id, status")
    .eq("user_id", userId)
    .maybeSingle();
  const stored = row as { stripe_subscription_id: string | null; status: string } | null;
  const status: string = deleted ? "canceled" : sub.status;
  // An old subscription ending must not take away a newer running plan.
  if (
    stored?.stripe_subscription_id && stored.stripe_subscription_id !== sub.id &&
    planGrantsStorage(stored.status) && !planGrantsStorage(status)
  ) {
    return;
  }

  const periodEnd = item?.current_period_end ?? sub.current_period_end;
  await db.from("tier_subscriptions").upsert(
    {
      user_id: userId,
      tier_id: tierId,
      stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer?.id,
      stripe_subscription_id: sub.id,
      status,
      current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      cancel_at_period_end: Boolean(sub.cancel_at_period_end || sub.cancel_at),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  await db.from("user_storage_tiers").upsert(
    {
      user_id: userId,
      tier_id: planGrantsStorage(status) ? tierId : freeId,
      assigned_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
}

async function handleSubscriptionUpsert(sub: any, env: StripeEnv) {
  if (isStorageSubscription(sub)) return handleStorageSubscription(sub, env, false);
  const userId = sub.metadata?.userId;
  if (!userId) {
    console.warn("subscription has no userId metadata", sub.id);
    return;
  }
  const item = sub.items?.data?.[0];
  const priceId = item?.price?.metadata?.lovable_external_id || item?.price?.id;
  const productId = item?.price?.product;
  const amountCents = item?.price?.unit_amount ?? null;
  const kind = kindFromMetadata(sub.metadata, "monthly");
  const periodStart = item?.current_period_start ?? sub.current_period_start;
  const periodEnd = item?.current_period_end ?? sub.current_period_end;

  await getSupabase().from("donation_subscriptions").upsert(
    {
      user_id: userId,
      stripe_subscription_id: sub.id,
      stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer?.id,
      price_id: priceId,
      product_id: productId,
      kind,
      status: sub.status,
      amount_cents: amountCents,
      currency: (item?.price?.currency || "eur").toLowerCase(),
      current_period_start: periodStart ? new Date(periodStart * 1000).toISOString() : null,
      current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      cancel_at_period_end: sub.cancel_at_period_end || false,
      environment: env,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_subscription_id" },
  );
}

async function handleSubscriptionDeleted(sub: any, env: StripeEnv) {
  if (isStorageSubscription(sub)) return handleStorageSubscription(sub, env, true);
  await getSupabase()
    .from("donation_subscriptions")
    .update({ status: "canceled", updated_at: new Date().toISOString() })
    .eq("stripe_subscription_id", sub.id)
    .eq("environment", env);
}

async function handleInvoicePaid(invoice: any, env: StripeEnv) {
  // Record each successful subscription invoice as a donation row for the registry/receipts
  const details = invoice.parent?.subscription_details ?? invoice.subscription_details;
  const subscriptionId = invoice.subscription || details?.subscription;
  if (!subscriptionId) return;
  const userId = details?.metadata?.userId || invoice.metadata?.userId || null;
  const kind = details?.metadata?.kind || invoice.metadata?.kind || "monthly";
  // Storage plan payments are a paid service, not gifts: keep them out of the donor records.
  if (kind === STORAGE_KIND) return;
  await getSupabase().from("donations").upsert(
    {
      user_id: userId,
      email: invoice.customer_email || null,
      donor_name: invoice.customer_name || null,
      amount_cents: invoice.amount_paid ?? 0,
      currency: (invoice.currency || "eur").toLowerCase(),
      kind,
      stripe_session_id: `invoice_${invoice.id}`,
      stripe_subscription_id: subscriptionId,
      stripe_customer_id: typeof invoice.customer === "string" ? invoice.customer : null,
      status: "completed",
      environment: env,
    },
    { onConflict: "stripe_session_id" },
  );
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const rawEnv = new URL(req.url).searchParams.get("env");
  if (rawEnv !== "sandbox" && rawEnv !== "live") {
    console.error("payments-webhook: invalid env", rawEnv);
    return new Response(JSON.stringify({ received: true, ignored: "invalid env" }), { status: 200 });
  }
  const env: StripeEnv = rawEnv;
  try {
    const event = await verifyWebhook(req, env);
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(event.data.object, env);
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
        await handleSubscriptionUpsert(event.data.object, env);
        break;
      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object, env);
        break;
      case "invoice.paid":
      case "invoice.payment_succeeded":
        await handleInvoicePaid(event.data.object, env);
        break;
      default:
        console.log("payments-webhook: unhandled", event.type);
    }
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("payments-webhook error", e);
    return new Response("Webhook error", { status: 400 });
  }
});
