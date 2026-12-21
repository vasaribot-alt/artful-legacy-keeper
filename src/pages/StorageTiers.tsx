import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AppLayout } from "@/components/AppLayout";
import { StorageUsageMeter } from "@/components/StorageUsageMeter";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { ArrowLeft, Check, HardDrive, ExternalLink, Loader2 } from "lucide-react";
import { functionErrorMessage, stripeEnvironment } from "@/lib/payments";
import { isRunning, storagePlanMessage } from "@/lib/planStatus";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { StoragePlanCheckout } from "@/components/payments/StoragePlanCheckout";
import { PaymentTestModeBanner } from "@/components/payments/PaymentTestModeBanner";
import { formatBytes, getStorageStatus, type StorageStatus } from "@/lib/storageQuota";

interface Tier {
  id: string;
  slug: string;
  name: string;
  quota_bytes: number;
  monthly_price_eur: number;
  description: string | null;
  display_order: number;
  stripe_price_id: string | null;
}

interface Subscription {
  status: string;
  cancel_at_period_end: boolean;
  current_period_end: string | null;
  tier_id: string;
  pending_tier_id: string | null;
}

const TIER_FEATURES: Record<string, string[]> = {
  free: ["Get started with the registry", "Web-optimized previews included", "Best for early-career artists"],
  pro: ["Original archival files preserved", "TIFF & RAW server-side conversion", "Suited to active practices"],
  archive: ["Comprehensive multi-decade archive", "Priority server processing", "Estate-grade documentation"],
  estate: ["Full estate and legacy storage", "Unlimited series and exhibitions", "Long-term preservation guarantee"],
};

export default function StorageTiers() {
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [status, setStatus] = useState<StorageStatus | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingSlug, setPendingSlug] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [checkout, setCheckout] = useState<{ tierName: string; clientSecret: string } | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [awaitingPlan, setAwaitingPlan] = useState(false);
  const [planAction, setPlanAction] = useState(false);

  useEffect(() => {
    const checkout = searchParams.get("checkout");
    if (checkout === "success") {
      toast({ title: "Thank you", description: "Your new plan is being applied. It can take a moment to show here." });
      setAwaitingPlan(true);
      searchParams.delete("checkout"); searchParams.delete("tier");
      setSearchParams(searchParams, { replace: true });
    } else if (checkout === "cancelled") {
      toast({ title: "Checkout cancelled", description: "No changes made to your subscription." });
      searchParams.delete("checkout");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const reload = async () => {
    const { data: u } = await supabase.auth.getUser();
    const uid = u.user?.id ?? null;
    setUserId(uid);

    const [tiersRes, st, subRes] = await Promise.all([
      supabase.from("storage_tiers").select("*").eq("is_active", true).order("display_order"),
      uid ? getStorageStatus(uid) : Promise.resolve(null),
      uid
        ? supabase
            .from("tier_subscriptions")
            .select("status, cancel_at_period_end, current_period_end, tier_id, pending_tier_id")
            .eq("user_id", uid)
            .maybeSingle()
        : Promise.resolve({ data: null } as never),
    ]);
    if (tiersRes.data) setTiers(tiersRes.data as Tier[]);
    setStatus(st);
    setSubscription((subRes as any).data ?? null);
    setLoading(false);
    return (subRes as any).data as Subscription | null;
  };

  useEffect(() => { reload(); }, []);

  // After paying, the plan arrives a few seconds later: keep looking until it shows.
  useEffect(() => {
    if (!awaitingPlan) return;
    let tries = 0;
    const timer = setInterval(async () => {
      tries += 1;
      const sub = await reload();
      if (isRunning(sub) || tries >= 15) {
        clearInterval(timer);
        setAwaitingPlan(false);
      }
    }, 2000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awaitingPlan]);

  const handleStopOrKeep = async (action: "stop" | "resume") => {
    if (!stripeEnvironment) return;
    setPlanAction(true);
    const { data, error } = await supabase.functions.invoke("manage-payments", {
      body: { environment: stripeEnvironment, target: "storage", action },
    });
    setPlanAction(false);
    if (error) {
      toast({ title: "That did not work", description: await functionErrorMessage(error), variant: "destructive" });
      return;
    }
    toast(action === "stop"
      ? {
          title: "Your plan is stopped",
          description: `You keep it until ${data?.endsAt ? new Date(data.endsAt).toLocaleDateString() : "the paid month ends"}. No files are deleted.`,
        }
      : { title: "Your plan continues", description: "It will renew as before." });
    reload();
  };

  const handleUpgrade = async (tier: Tier) => {
    if (!stripeEnvironment) {
      toast({ title: "Paid plans are not open yet", description: "Please try again soon." });
      return;
    }
    setPendingSlug(tier.slug);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          tier_slug: tier.slug,
          environment: stripeEnvironment,
          returnUrl: `${window.location.origin}/storage-tiers?checkout=success`,
        },
      });
      if (error) throw new Error(await functionErrorMessage(error, "The plan could not be changed. Please try again."));
      if (data?.clientSecret) {
        setCheckout({ tierName: tier.name, clientSecret: data.clientSecret });
      } else if (data?.changed === "now") {
        toast({ title: `You are now on ${tier.name}`, description: "The difference for the rest of this month has been charged." });
        setAwaitingPlan(true);
      } else if (data?.changed === "next_period") {
        toast({
          title: `${tier.name} starts on ${new Date(data.effective).toLocaleDateString()}`,
          description: "You keep your current plan until then. No files are deleted.",
        });
        reload();
      } else if (data?.changed === "kept") {
        toast({ title: `You stay on ${tier.name}`, description: "Your plan continues as before." });
        reload();
      } else {
        throw new Error("The plan could not be started.");
      }
    } catch (e: any) {
      toast({ title: "The plan could not be changed", description: e?.message ?? "Please try again.", variant: "destructive" });
    } finally {
      setPendingSlug(null);
    }
  };

  const handleManage = async () => {
    if (!stripeEnvironment) return;
    setPortalLoading(true);
    // Open the tab during the click so the browser does not block it.
    const tab = window.open("", "_blank");
    try {
      const { data, error } = await supabase.functions.invoke("manage-payments", {
        body: { environment: stripeEnvironment, target: "storage", action: "portal", returnUrl: `${window.location.origin}/storage-tiers` },
      });
      if (error) throw new Error(await functionErrorMessage(error, "The page could not be opened."));
      if (!data?.url) throw new Error("The page could not be opened.");
      if (tab) tab.location.href = data.url;
      else window.location.href = data.url;
    } catch (e: any) {
      tab?.close();
      toast({ title: "Could not open your payment details", description: e?.message, variant: "destructive" });
    } finally {
      setPortalLoading(false);
    }
  };

  const hasActiveSub = isRunning(subscription);
  const planName = tiers.find((t) => t.id === subscription?.tier_id)?.name ?? "Your plan";
  const pendingTier = tiers.find((t) => t.id === subscription?.pending_tier_id) ?? null;

  return (
    <AppLayout>
      {stripeEnvironment === "sandbox" && <PaymentTestModeBanner />}
      <div className="max-w-6xl mx-auto px-6 py-12">
        {checkout ? (
          <div className="max-w-2xl mx-auto">
            <button
              onClick={() => setCheckout(null)}
              className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to plans
            </button>
            <h1 className="text-2xl font-serif tracking-tight mb-6">{checkout.tierName} plan</h1>
            <div className="rounded-sm border border-border bg-card p-1 sm:p-4">
              <StoragePlanCheckout clientSecret={checkout.clientSecret} />
            </div>
          </div>
        ) : (
        <>
        <header className="mb-10 flex items-start justify-between gap-6 flex-wrap">
          <div>
            <h1 className="text-3xl font-serif tracking-tight mb-2">Cloud Storage</h1>
            <p className="text-muted-foreground max-w-2xl">
              Your archive is preserved at full resolution. Originals are stored privately for archival integrity, while
              web-optimized previews keep the platform fast.
            </p>
          </div>
          {hasActiveSub && (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleManage} disabled={portalLoading}>
                {portalLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ExternalLink className="w-3.5 h-3.5" />}
                Card and invoices
              </Button>
              {subscription?.cancel_at_period_end ? (
                <Button size="sm" onClick={() => handleStopOrKeep("resume")} disabled={planAction}>
                  {planAction && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Keep my plan
                </Button>
              ) : (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" disabled={planAction}>
                      {planAction && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Stop plan
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Stop {planName}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        You keep the plan until the paid month ends, then your storage returns to Free. No files are
                        deleted; if you hold more than Free allows, new uploads wait until you free space or choose a
                        plan again.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep my plan</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleStopOrKeep("stop")}>Stop plan</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          )}
        </header>

        {userId && (
          <section className="mb-10">
            <StorageUsageMeter userId={userId} />
          </section>
        )}

        {awaitingPlan && (
          <div className="mb-6 flex items-center gap-2 text-sm border border-border rounded-sm p-3 bg-secondary/30" role="status">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Your plan is being applied…
          </div>
        )}
        {subscription && (
          <div
            data-testid="plan-status"
            className={`mb-6 text-sm border rounded-sm p-3 ${
              subscription.status === "past_due" ? "border-destructive text-destructive" : "border-border bg-secondary/30"
            }`}
          >
            {storagePlanMessage(subscription, planName, pendingTier?.name)}
          </div>
        )}

        <section>
          <h2 className="text-sm uppercase tracking-wide text-muted-foreground mb-4">Available tiers</h2>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-72 bg-secondary animate-pulse rounded-sm" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {tiers.map((t) => {
                const isCurrent = status?.tier_slug === t.slug;
                const isFree = t.slug === "free";
                const isPending = pendingSlug === t.slug;
                const stripeReady = stripeEnvironment !== null;
                const currentPrice = Number(tiers.find((x) => x.slug === status?.tier_slug)?.monthly_price_eur ?? 0);
                const isPendingTier = pendingTier?.id === t.id;
                const actionLabel = !hasActiveSub
                  ? "Choose plan"
                  : Number(t.monthly_price_eur) > currentPrice
                    ? "Move up now"
                    : "Move down next month";
                return (
                  <div
                    key={t.id}
                    className={`border rounded-sm p-6 flex flex-col bg-card transition-colors ${
                      isCurrent ? "border-foreground" : "border-border"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <HardDrive className="w-4 h-4 text-muted-foreground" />
                      <h3 className="text-lg font-medium">{t.name}</h3>
                      {isCurrent && (
                        <span className="ml-auto text-[10px] px-2 py-0.5 bg-foreground text-background rounded-sm uppercase tracking-wide">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">{t.description}</p>
                    <div className="mb-1">
                      <span className="text-2xl font-serif">{formatBytes(Number(t.quota_bytes))}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mb-6">
                      {isFree
                        ? "Included"
                        : `€${Number(t.monthly_price_eur).toFixed(2)} / month`}
                    </div>
                    <ul className="space-y-2 text-sm flex-1 mb-6">
                      {(TIER_FEATURES[t.slug] || []).map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 mt-0.5 text-muted-foreground flex-shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    {isPendingTier && (
                      <div className="text-xs text-center text-muted-foreground mb-2">Starts when your paid month ends</div>
                    )}
                    {!isFree && !isCurrent && !isPendingTier && (
                      <Button
                        variant={stripeReady ? "default" : "outline"}
                        size="sm"
                        className="w-full"
                        onClick={() => handleUpgrade(t)}
                        disabled={isPending}
                      >
                        {isPending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : stripeReady ? (
                          actionLabel
                        ) : (
                          "Coming soon"
                        )}
                      </Button>
                    )}
                    {isCurrent && !isFree && (
                      pendingTier || subscription?.cancel_at_period_end ? (
                        <Button variant="outline" size="sm" className="w-full" onClick={() => handleUpgrade(t)} disabled={isPending}>
                          {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : `Stay on ${t.name}`}
                        </Button>
                      ) : (
                        <div className="text-xs text-center text-muted-foreground">Active plan</div>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <p className="text-xs text-muted-foreground mt-10 max-w-2xl">
          Heavy formats such as TIFF and RAW are automatically converted to web-optimized JPEG previews server-side. The
          original archival file is always preserved. A bigger plan starts at once and you pay the difference;
          a smaller plan starts when your paid month ends. If you stop a plan you keep it until the paid month ends.
          Your files are never deleted: if you hold more than a plan allows, new uploads wait until you free space
          or choose a bigger plan.
        </p>
        </>
        )}
      </div>
    </AppLayout>
  );
}
