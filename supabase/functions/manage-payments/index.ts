// Lets a signed-in person stop or keep their own storage plan or recurring gift,
// and open the payment provider's page to change the card or see invoices.
// Stopping always takes effect when the paid period ends.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://esm.sh/zod@3.23.8";
import { createStripeClient } from "../_shared/stripe.ts";
import { isAllowedReturnUrl } from "../_shared/gifts.ts";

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

const Body = z.object({
  environment: z.enum(["sandbox", "live"]),
  action: z.enum(["stop", "resume", "portal"]),
  target: z.enum(["storage", "gift"]),
  subscriptionId: z.string().regex(/^sub_[a-zA-Z0-9]+$/).optional(),
  returnUrl: z.string().max(500).optional(),
});

const PORTAL_MARK = "garf_card_and_invoices";

// The provider's page is limited to the card and invoices; stopping is done on this site
// so that the foundation's own rules always apply.
async function portalConfiguration(stripe: ReturnType<typeof createStripeClient>): Promise<string> {
  const list = await stripe.billingPortal.configurations.list({ active: true, limit: 20 });
  const found = list.data.find((c: any) => c.metadata?.purpose === PORTAL_MARK);
  if (found) return found.id;
  const created = await stripe.billingPortal.configurations.create({
    business_profile: { headline: "Global Artist Registry Foundation" },
    features: {
      payment_method_update: { enabled: true },
      invoice_history: { enabled: true },
    },
    metadata: { purpose: PORTAL_MARK },
  } as any);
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
    const userId = userData.user.id;

    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: "invalid_request", fields: parsed.error.flatten().fieldErrors }, 400);
    const { environment: env, action, target, subscriptionId } = parsed.data;

    const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const stripe = createStripeClient(env);

    // Only the person's own plan or gift can be reached.
    let subId: string | null = null;
    let customerId: string | null = null;
    if (target === "storage") {
      const { data } = await admin
        .from("tier_subscriptions")
        .select("stripe_subscription_id, stripe_customer_id")
        .eq("user_id", userId)
        .maybeSingle();
      subId = data?.stripe_subscription_id ?? null;
      customerId = data?.stripe_customer_id ?? null;
    } else {
      let q = admin
        .from("donation_subscriptions")
        .select("stripe_subscription_id, stripe_customer_id")
        .eq("user_id", userId)
        .eq("environment", env)
        .order("created_at", { ascending: false })
        .limit(1);
      if (subscriptionId) q = q.eq("stripe_subscription_id", subscriptionId);
      const { data } = await q.maybeSingle();
      subId = data?.stripe_subscription_id ?? null;
      customerId = data?.stripe_customer_id ?? null;
    }

    if (action === "portal") {
      if (!customerId) return json({ error: "not_found", message: "No payment details were found for your account." }, 404);
      const portal = await stripe.billingPortal.sessions.create({
        customer: customerId,
        configuration: await portalConfiguration(stripe),
        return_url: isAllowedReturnUrl(parsed.data.returnUrl)
          ? parsed.data.returnUrl
          : "https://globalartistregistry.org/dashboard",
      });
      return json({ url: portal.url });
    }

    if (!subId) return json({ error: "not_found", message: "Nothing running was found for your account." }, 404);
    let sub: any;
    try {
      sub = await stripe.subscriptions.retrieve(subId);
    } catch (_e) {
      return json({ error: "not_found", message: "This could not be found in the payment account." }, 404);
    }
    if (sub.status === "canceled" || sub.status === "incomplete_expired") {
      return json({ error: "already_ended", message: "This has already ended." }, 409);
    }

    const stopping = action === "stop";
    // A waiting smaller plan is dropped when the plan is stopped.
    const scheduleId: string | null = typeof sub.schedule === "string" ? sub.schedule : sub.schedule?.id ?? null;
    if (stopping && scheduleId) await stripe.subscriptionSchedules.release(scheduleId);
    const updated: any = await stripe.subscriptions.update(subId, { cancel_at_period_end: stopping });
    const periodEnd = updated.items?.data?.[0]?.current_period_end ?? updated.current_period_end ?? null;

    // Show the result at once; the payment provider's notice confirms it shortly after.
    const now = new Date().toISOString();
    if (target === "storage") {
      await admin.from("tier_subscriptions")
        .update({ cancel_at_period_end: stopping, ...(stopping && { pending_tier_id: null }), updated_at: now })
        .eq("user_id", userId).eq("stripe_subscription_id", subId);
    } else {
      await admin.from("donation_subscriptions")
        .update({ cancel_at_period_end: stopping, updated_at: now })
        .eq("user_id", userId).eq("stripe_subscription_id", subId);
    }
    return json({
      stopped: stopping,
      endsAt: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    });
  } catch (err) {
    console.error("manage-payments error", err);
    return json({ error: "internal_error", message: String((err as Error)?.message || err) }, 500);
  }
});
