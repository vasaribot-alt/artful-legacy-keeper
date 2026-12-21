// Webhook for built-in payments: gifts (one-off, monthly, annual collector gift) and storage plans.
// Stripe sends events here at /payments-webhook?env=sandbox|live
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient, verifyWebhook } from "../_shared/stripe.ts";
import { STORAGE_KIND, planGrantsStorage, slugFromStoragePriceId } from "../_shared/storagePlan.ts";
import { giftKindForPrice, giftStatusForPayment, receiptNumber } from "../_shared/gifts.ts";
import { FOUNDATION } from "../_shared/foundation.ts";
import { sendTemplateEmail } from "../_shared/transactional-email-templates/send-email.ts";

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

const GIFT_LABEL: Record<string, string> = {
  one_off: "One-off gift",
  monthly: "Monthly gift",
  annual: "Annual gift",
  collector_access: "Annual collector gift",
};

// Sends the thank-you email with receipt details once per gift.
async function sendReceiptOnce(sessionKey: string) {
  const db = getSupabase();
  const { data: claimed } = await db
    .from("donations")
    .update({ receipt_sent_at: new Date().toISOString() })
    .eq("stripe_session_id", sessionKey)
    .eq("status", "completed")
    .is("receipt_sent_at", null)
    .not("email", "is", null)
    .select("id, email, donor_name, amount_cents, currency, kind, environment, created_at");
  const gift = (claimed as any[] | null)?.[0];
  if (!gift) return;
  // Addresses that cannot receive mail (used in automated checks) are skipped.
  if (/@example\.(com|org|net)$/i.test(gift.email)) return;
  try {
    await sendTemplateEmail("donation-receipt", gift.email, {
      idempotencyKey: `donation-receipt-${gift.id}`,
      replyTo: FOUNDATION.email,
      templateData: {
        donorName: gift.donor_name ?? undefined,
        amount: new Intl.NumberFormat("en-IE", { style: "currency", currency: (gift.currency || "eur").toUpperCase() })
          .format(gift.amount_cents / 100),
        date: new Date(gift.created_at).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" }),
        receiptNumber: receiptNumber(gift),
        giftType: GIFT_LABEL[gift.kind] ?? "Gift",
        isTest: gift.environment === "sandbox",
        recurring: gift.kind !== "one_off",
        foundation: {
          legal_name: FOUNDATION.legal_name,
          address: `${FOUNDATION.address_line_1}, ${FOUNDATION.address_line_2}, ${FOUNDATION.country}`,
          kvk: FOUNDATION.kvk,
          rsin: FOUNDATION.rsin,
          email: FOUNDATION.email,
        },
      },
    });
  } catch (e) {
    // Let a later notice for the same gift try again.
    console.error("payments-webhook: receipt email failed", gift.id, e);
    await db.from("donations").update({ receipt_sent_at: null }).eq("id", gift.id);
  }
}

// A one-off gift. Bank payments that settle later stay "pending" until the money arrives.
async function handleCheckoutCompleted(session: any, env: StripeEnv, outcome?: "completed" | "failed") {
  const kind = session.metadata?.kind;
  if (session.mode !== "payment" || kind === STORAGE_KIND) return; // recurring gifts and plans: handled by their own notices
  const status = outcome ?? giftStatusForPayment(session.payment_status);
  await getSupabase().from("donations").upsert(
    {
      user_id: session.metadata?.userId || null,
      email: session.customer_details?.email || session.customer_email || null,
      donor_name: session.customer_details?.name || null,
      amount_cents: session.amount_total ?? 0,
      currency: (session.currency || "eur").toLowerCase(),
      kind: "one_off",
      stripe_session_id: session.id,
      stripe_payment_intent_id: typeof session.payment_intent === "string" ? session.payment_intent : null,
      stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
      status,
      environment: env,
    },
    { onConflict: "stripe_session_id" },
  );
  if (status === "completed") await sendReceiptOnce(session.id);
}

// A refunded one-off gift is no longer counted as received.
async function handleChargeRefunded(charge: any, env: StripeEnv) {
  const paymentIntent = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
  if (!paymentIntent || !charge.refunded) return;
  await getSupabase().from("donations")
    .update({ status: "refunded" })
    .eq("stripe_payment_intent_id", paymentIntent)
    .eq("environment", env);
}

// Notices can arrive out of order, so the current state is always read from the payment account.
async function latestSubscription(sub: any, env: StripeEnv): Promise<any> {
  try {
    return await createStripeClient(env).subscriptions.retrieve(sub.id);
  } catch (e) {
    console.warn("payments-webhook: could not read current subscription, using the notice", sub.id, e);
    return sub;
  }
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
async function handleStorageSubscription(notice: any, env: StripeEnv, deleted: boolean) {
  if (!storageEventApplies(env)) {
    console.log("payments-webhook: test storage event ignored, live payments are on", notice.id);
    return;
  }
  const sub = deleted ? notice : await latestSubscription(notice, env);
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
    .select("stripe_subscription_id, status, pending_tier_id")
    .eq("user_id", userId)
    .maybeSingle();
  const stored = row as { stripe_subscription_id: string | null; status: string; pending_tier_id: string | null } | null;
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
      // A waiting smaller plan is over once it has started, or when nothing is scheduled any more.
      ...((!sub.schedule || !planGrantsStorage(status) || stored?.pending_tier_id === tierId) && { pending_tier_id: null }),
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

// A recurring gift. Gifts from donors who are not signed in are recorded too, without an account.
async function handleSubscriptionUpsert(notice: any, env: StripeEnv) {
  if (isStorageSubscription(notice)) return handleStorageSubscription(notice, env, false);
  const sub = await latestSubscription(notice, env);
  const item = sub.items?.data?.[0];
  const priceId = item?.price?.lookup_key || item?.price?.metadata?.lovable_external_id || item?.price?.id;
  // The kind follows the price; anything else is recorded as a monthly gift.
  const kind = giftKindForPrice(priceId) ?? "monthly";
  const periodStart = item?.current_period_start ?? sub.current_period_start;
  const periodEnd = item?.current_period_end ?? sub.current_period_end;

  await getSupabase().from("donation_subscriptions").upsert(
    {
      user_id: sub.metadata?.userId || null,
      stripe_subscription_id: sub.id,
      stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer?.id,
      price_id: priceId,
      product_id: item?.price?.product,
      kind,
      status: sub.status,
      amount_cents: item?.price?.unit_amount ?? null,
      currency: (item?.price?.currency || "eur").toLowerCase(),
      current_period_start: periodStart ? new Date(periodStart * 1000).toISOString() : null,
      current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      cancel_at_period_end: Boolean(sub.cancel_at_period_end || sub.cancel_at),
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
  const rawKind = details?.metadata?.kind || invoice.metadata?.kind || "monthly";
  // Storage plan payments are a paid service, not gifts: keep them out of the donor records.
  if (rawKind === STORAGE_KIND) return;
  if (!invoice.amount_paid) return; // nothing was received
  const kind = ["monthly", "annual", "collector_access"].includes(rawKind) ? rawKind : "monthly";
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
  // Keep the donor's email on the running gift, so the Foundation can reach a donor without an account.
  if (invoice.customer_email) {
    await getSupabase().from("donation_subscriptions")
      .update({ email: invoice.customer_email })
      .eq("stripe_subscription_id", subscriptionId)
      .is("email", null);
  }
  await sendReceiptOnce(`invoice_${invoice.id}`);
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
      case "checkout.session.async_payment_succeeded":
        await handleCheckoutCompleted(event.data.object, env, "completed");
        break;
      case "checkout.session.async_payment_failed":
        await handleCheckoutCompleted(event.data.object, env, "failed");
        break;
      case "charge.refunded":
        await handleChargeRefunded(event.data.object, env);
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
