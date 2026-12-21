import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, ExternalLink, Heart, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { PaymentTestModeBanner } from "@/components/payments/PaymentTestModeBanner";
import { functionErrorMessage, stripeEnvironment } from "@/lib/payments";
import { GIFT_LABEL, giftMessage, isRunning } from "@/lib/planStatus";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Gift {
  id: string;
  amount_cents: number;
  currency: string;
  kind: string;
  status: string;
  created_at: string;
}

interface RunningGift {
  id: string;
  stripe_subscription_id: string;
  kind: string;
  status: string;
  amount_cents: number | null;
  currency: string;
  cancel_at_period_end: boolean;
  current_period_end: string | null;
}

const money = (cents: number | null, currency: string) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: (currency || "eur").toUpperCase() }).format((cents ?? 0) / 100);

const STATUS_LABEL: Record<string, string> = {
  completed: "Received",
  pending: "Waiting for the bank",
  failed: "Not completed",
  refunded: "Refunded",
};

export default function MyGifts() {
  const queryClient = useQueryClient();
  const env = stripeEnvironment;
  const [receipts, setReceipts] = useState<Record<string, string>>({});
  const [preparing, setPreparing] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["my-gifts", env],
    enabled: !!env,
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const uid = u.user?.id;
      if (!uid) return { gifts: [] as Gift[], running: [] as RunningGift[] };
      const [g, r] = await Promise.all([
        supabase
          .from("donations")
          .select("id, amount_cents, currency, kind, status, created_at")
          .eq("user_id", uid)
          .eq("environment", env!)
          .order("created_at", { ascending: false })
          .order("id")
          .limit(200),
        supabase
          .from("donation_subscriptions")
          .select("id, stripe_subscription_id, kind, status, amount_cents, currency, cancel_at_period_end, current_period_end")
          .eq("user_id", uid)
          .eq("environment", env!)
          .order("created_at", { ascending: false }),
      ]);
      if (g.error) throw g.error;
      if (r.error) throw r.error;
      return { gifts: (g.data ?? []) as Gift[], running: (r.data ?? []) as RunningGift[] };
    },
  });

  const change = useMutation({
    mutationFn: async (v: { subscriptionId: string; action: "stop" | "resume" }) => {
      const { data, error } = await supabase.functions.invoke("manage-payments", {
        body: { environment: env, target: "gift", action: v.action, subscriptionId: v.subscriptionId },
      });
      if (error) throw new Error(await functionErrorMessage(error));
      return { ...data, action: v.action };
    },
    onSuccess: (res) => {
      toast(res.action === "stop"
        ? { title: "Your gift is stopped", description: "No further payments will be taken. Thank you for your support." }
        : { title: "Your gift continues", description: "Thank you for your support." });
      queryClient.invalidateQueries({ queryKey: ["my-gifts"] });
    },
    onError: (e: Error) => toast({ title: "That did not work", description: e.message, variant: "destructive" }),
  });

  const openCard = async () => {
    // Open the tab during the click so the browser does not block it.
    const tab = window.open("", "_blank");
    const { data, error } = await supabase.functions.invoke("manage-payments", {
      body: { environment: env, target: "gift", action: "portal", returnUrl: `${window.location.origin}/my-gifts` },
    });
    if (error || !data?.url) {
      tab?.close();
      toast({ title: "Could not open your payment details", description: await functionErrorMessage(error, "Please try again."), variant: "destructive" });
      return;
    }
    if (tab) tab.location.href = data.url;
    else window.location.href = data.url;
  };

  // The receipt is prepared first and downloaded with a separate click, which also works on phones.
  const prepareReceipt = async (giftId: string) => {
    setPreparing(giftId);
    try {
      const { data: s } = await supabase.auth.getSession();
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-donation-receipt`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${s.session?.access_token ?? ""}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({ donation_id: giftId }),
      });
      if (!res.ok) throw new Error("The receipt could not be prepared.");
      const url = URL.createObjectURL(await res.blob());
      setReceipts((r) => ({ ...r, [giftId]: url }));
    } catch (e) {
      toast({ title: "Receipt not available", description: (e as Error).message, variant: "destructive" });
    } finally {
      setPreparing(null);
    }
  };

  const running = data?.running.filter((r) => isRunning(r)) ?? [];

  return (
    <AppLayout>
      <PaymentTestModeBanner />
      <div className="max-w-3xl mx-auto px-6 py-12">
        <header className="mb-10">
          <h1 className="text-3xl font-serif tracking-tight mb-2">My gifts</h1>
          <p className="text-muted-foreground">
            Your gifts to GARF and their receipts. All donation proceeds support keeping archives for contemporary
            artists. Gifts are voluntary and can be stopped at any time.
          </p>
        </header>

        {!env ? (
          <p className="text-sm text-muted-foreground">Online gifts are not open yet.</p>
        ) : isLoading ? (
          <div className="h-32 bg-secondary animate-pulse rounded-sm" />
        ) : error ? (
          <p className="text-sm text-destructive">Your gifts could not be loaded. Please try again.</p>
        ) : (
          <>
            <section className="mb-12">
              <h2 className="text-sm uppercase tracking-wide text-muted-foreground mb-4">Recurring gifts</h2>
              {running.length === 0 ? (
                <div className="border border-border rounded-sm p-6 text-sm text-muted-foreground">
                  You have no recurring gift.{" "}
                  <Link to="/donate" className="underline text-foreground">Make a gift</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {running.map((r) => (
                    <div key={r.id} className="border border-border rounded-sm p-5 flex flex-wrap items-center gap-4" data-testid="running-gift">
                      <Heart className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                      <div className="flex-1 min-w-[12rem]">
                        <div className="font-medium">
                          {GIFT_LABEL[r.kind] ?? "Gift"} · {money(r.amount_cents, r.currency)}
                        </div>
                        <div className="text-sm text-muted-foreground">{giftMessage(r)}</div>
                      </div>
                      {r.cancel_at_period_end ? (
                        <Button
                          size="sm"
                          disabled={change.isPending}
                          onClick={() => change.mutate({ subscriptionId: r.stripe_subscription_id, action: "resume" })}
                        >
                          Continue my gift
                        </Button>
                      ) : (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" disabled={change.isPending}>Stop gift</Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Stop this gift?</AlertDialogTitle>
                              <AlertDialogDescription>
                                No further payments will be taken. Gifts already made are not returned. Your account
                                and workspace stay exactly as they are.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Keep giving</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => change.mutate({ subscriptionId: r.stripe_subscription_id, action: "stop" })}
                              >
                                Stop gift
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  ))}
                  <Button variant="ghost" size="sm" onClick={openCard}>
                    <ExternalLink className="w-3.5 h-3.5" />
                    Change card
                  </Button>
                </div>
              )}
            </section>

            <section>
              <h2 className="text-sm uppercase tracking-wide text-muted-foreground mb-4">Gifts and receipts</h2>
              {data!.gifts.length === 0 ? (
                <div className="border border-border rounded-sm p-6 text-sm text-muted-foreground">
                  No gifts are recorded for this account yet. Gifts made without signing in are not shown here; their
                  receipt details arrive by email.
                </div>
              ) : (
                <ul className="border border-border rounded-sm divide-y divide-border">
                  {data!.gifts.map((g) => (
                    <li key={g.id} className="p-4 flex flex-wrap items-center gap-4 text-sm" data-testid="gift-row">
                      <div className="flex-1 min-w-[12rem]">
                        <div className="font-medium">{money(g.amount_cents, g.currency)} · {GIFT_LABEL[g.kind] ?? "Gift"}</div>
                        <div className="text-muted-foreground">
                          {new Date(g.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                          {" · "}{STATUS_LABEL[g.status] ?? g.status}
                        </div>
                      </div>
                      {g.status === "completed" && (
                        receipts[g.id] ? (
                          <Button asChild size="sm">
                            <a href={receipts[g.id]} download={`GARF-receipt-${g.id.slice(0, 8)}.pdf`}>
                              <Download className="w-3.5 h-3.5" />
                              Download receipt
                            </a>
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" disabled={preparing === g.id} onClick={() => prepareReceipt(g.id)}>
                            {preparing === g.id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            Prepare receipt
                          </Button>
                        )
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </AppLayout>
  );
}
