// Foundation-admin only: permanently delete a user account and their data.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader) return json({ error: "Missing authorization" }, 401);

    const userClient = createClient(SUPABASE_URL, ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user: caller } } = await userClient.auth.getUser();
    if (!caller) return json({ error: "Not authenticated" }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

    const { data: isFoundation } = await admin.rpc("has_role", {
      _user_id: caller.id,
      _role: "foundation",
    });
    if (!isFoundation) return json({ error: "Not authorized" }, 403);

    const { userId } = await req.json();
    if (!userId || typeof userId !== "string") return json({ error: "userId required" }, 400);
    if (userId === caller.id) return json({ error: "You cannot delete your own account" }, 400);

    // Stop every running plan or gift first, so a removed account is never charged again.
    const [{ data: plan }, { data: gifts }] = await Promise.all([
      admin.from("tier_subscriptions").select("stripe_subscription_id, status").eq("user_id", userId),
      admin.from("donation_subscriptions").select("stripe_subscription_id, status").eq("user_id", userId),
    ]);
    const running = [...(plan ?? []), ...(gifts ?? [])]
      .filter((r) => r.stripe_subscription_id && !["canceled", "incomplete_expired"].includes(r.status))
      .map((r) => r.stripe_subscription_id as string);
    for (const subId of running) {
      for (const env of ["live", "sandbox"] as StripeEnv[]) {
        if (!Deno.env.get(env === "live" ? "STRIPE_LIVE_API_KEY" : "STRIPE_SANDBOX_API_KEY")) continue;
        const stripe = createStripeClient(env);
        let found: { status: string } | null = null;
        try {
          found = await stripe.subscriptions.retrieve(subId);
        } catch (_e) {
          continue; // belongs to the other payment environment
        }
        if (found.status === "canceled" || found.status === "incomplete_expired") break;
        try {
          await stripe.subscriptions.cancel(subId);
        } catch (e) {
          console.error("admin-delete-user: could not stop payment", subId, e);
          return json({ error: "This account has a running payment that could not be stopped. The account was not deleted; please try again." }, 409);
        }
        break;
      }
    }

    // Remove owned records that would block the auth user deletion.
    const ownerTables: Array<[string, string]> = [
      ["artworks", "owner_id"],
      ["collector_facilities", "owner_id"],
      ["portfolios", "user_id"],
      ["exhibitions", "user_id"],
      ["catalogues", "user_id"],
      ["series_groups", "user_id"],
      ["user_uploads", "user_id"],
      ["user_storage_tiers", "user_id"],
      ["tier_subscriptions", "user_id"],
      ["donation_subscriptions", "user_id"],
      ["founding_artists", "user_id"],
      ["user_roles", "user_id"],
      ["profiles", "user_id"],
    ];

    for (const [table, col] of ownerTables) {
      const { error } = await admin.from(table).delete().eq(col, userId);
      if (error) console.error(`delete ${table} failed:`, error.message);
    }

    const { error: authError } = await admin.auth.admin.deleteUser(userId);
    if (authError) return json({ error: authError.message }, 400);

    console.log(`User ${userId} deleted by ${caller.id}`);
    return json({ success: true });
  } catch (e) {
    console.error("admin-delete-user error", e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
