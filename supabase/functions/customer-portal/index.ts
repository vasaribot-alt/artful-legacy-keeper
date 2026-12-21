// Opens the payment provider's own page where the artist can stop a storage plan,
// change the card or see invoices.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";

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

    const body = await req.json().catch(() => ({}));
    if (body.environment !== "live" && body.environment !== "sandbox") {
      return json({ error: "payments_not_active" }, 400);
    }
    const env: StripeEnv = body.environment;
    const returnUrl: string = typeof body.returnUrl === "string" && body.returnUrl
      ? body.returnUrl
      : "https://globalartistregistry.org/storage-tiers";

    const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: sub } = await admin
      .from("tier_subscriptions")
      .select("stripe_customer_id")
      .eq("user_id", userData.user.id)
      .maybeSingle();
    if (!sub?.stripe_customer_id) return json({ error: "no_customer" }, 404);

    const stripe = createStripeClient(env);
    const portal = await stripe.billingPortal.sessions.create({
      customer: sub.stripe_customer_id,
      return_url: returnUrl,
    });
    return json({ url: portal.url });
  } catch (err) {
    console.error("customer-portal error", err);
    return json({ error: "internal_error", message: String((err as Error)?.message || err) }, 500);
  }
});
