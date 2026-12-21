import GarfLogo from "@/components/GarfLogo";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

const points = [
  { title: "Free for artists", body: "Registration costs nothing, now or later." },
  { title: "Your archive is yours", body: "You own your records and can download your full archive at any time." },
  { title: "Start while you study", body: "Document each work as you make it. It is far easier than reconstructing it years later." },
  { title: "Entirely your choice", body: "Your academy may encourage you, but registering and what you share is up to you alone." },
];

const AcademyJoin = () => {
  const { code = "" } = useParams();
  const [signedIn, setSignedIn] = useState(false);
  const [shareName, setShareName] = useState(false);
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
  }, []);

  const { data: academy, isLoading } = useQuery({
    queryKey: ["academy-public", code],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_academy_public", { _code: code });
      if (error) throw error;
      return (Array.isArray(data) ? data[0] : data) ?? null;
    },
  });
  const join = useMutation({
    mutationFn: async () => { const { error } = await supabase.rpc("join_academy", { _code: code, _share_name: shareName }); if (error) throw error; },
    onSuccess: () => setJoined(true),
    onError: (e: Error) => toast.error(e.message || "Could not add you to the academy's list"),
  });

  if (isLoading) return null;

  if (!academy) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <h1 className="text-2xl mb-3">Academy link not found</h1>
          <p className="text-sm text-muted-foreground mb-6">This academy link is not active. You can still register directly.</p>
          <Button asChild><Link to="/register">Create your archive</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{`${academy.name} students: start your archive with GARF`}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <header className="border-b border-border">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/"><GarfLogo className="h-16" /></Link>
          {!signedIn && <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground">Sign in</Link>}
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-16">
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">
          An invitation from {academy.name}{[academy.city, academy.country].filter(Boolean).length ? ` · ${[academy.city, academy.country].filter(Boolean).join(", ")}` : ""}
        </p>
        <h1 className="text-4xl font-serif leading-tight mb-5">Students of {academy.name}: start your own archive</h1>
        <p className="text-base text-muted-foreground max-w-2xl mb-10">
          GARF is an independent, non-profit registry where artists document their own work and keep control of their own archive.
          {" "}{academy.name} invites its students to begin now.
        </p>

        {signedIn ? (
          <div className="border border-border rounded-sm p-6 space-y-4 mb-16">
            {joined ? (
              <p className="text-sm">You are now on {academy.name}'s list of registered students. You can change this at any time on your Artist Profile.</p>
            ) : (
              <>
                <p className="text-sm">You already have a GARF account. Would you like {academy.name} to know that you have registered?</p>
                <label className="flex items-start gap-2.5 text-sm">
                  <Checkbox className="mt-0.5" checked={shareName} onCheckedChange={(v) => setShareName(v === true)} />
                  <span>Let {academy.name} see my name on its list of registered students. It cannot see my works.</span>
                </label>
                <Button disabled={join.isPending} onClick={() => join.mutate()}>{join.isPending ? "Saving…" : `Join ${academy.name}'s list`}</Button>
              </>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 mb-16">
            <Button asChild size="lg"><Link to={`/register?academy=${encodeURIComponent(code)}`}>Register as an artist</Link></Button>
            <Button asChild variant="outline" size="lg"><Link to="/invitation">Download the invitation (PDF)</Link></Button>
          </div>
        )}

        <div className="grid gap-8 sm:grid-cols-2 border-t border-border pt-12">
          {points.map((p) => (
            <div key={p.title}>
              <h2 className="text-base font-medium mb-2">{p.title}</h2>
              <p className="text-sm text-muted-foreground">{p.body}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-border mt-12 pt-8 text-sm text-muted-foreground">
          <p>
            What does {academy.name} see? Only that you registered, and your name if you agree. Never your works, unless it asks and you approve.{" "}
            <Link to="/about" className="text-foreground underline">Read about the foundation</Link>.
          </p>
        </div>
      </main>
    </div>
  );
};

export default AcademyJoin;
