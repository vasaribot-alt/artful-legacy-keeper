import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { GraduationCap } from "lucide-react";

/** The artist's list of university research requests: only the artist approves, declines or withdraws access. */
export function ResearchAccessRequests({ hideWhenEmpty = false }: { hideWhenEmpty?: boolean }) {
  const client = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["research-requests-artist"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_my_research_requests");
      if (error) throw error;
      return data ?? [];
    },
  });
  const act = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: "approve" | "decline" | "revoke" }) => {
      const { error } = action === "revoke"
        ? await supabase.rpc("revoke_research_access", { _request_id: id })
        : await supabase.rpc("decide_research_access", { _request_id: id, _approve: action === "approve" });
      if (error) throw error;
      return action;
    },
    onSuccess: (action) => {
      toast.success(action === "approve" ? "Access approved" : action === "decline" ? "Request declined" : "Access withdrawn");
      client.invalidateQueries({ queryKey: ["research-requests-artist"] });
    },
    onError: (e: Error) => toast.error(e.message || "Could not save your decision"),
  });

  const rows = data ?? [];
  if (hideWhenEmpty && (isLoading || error || !rows.some((r) => r.status === "pending"))) return null;
  const shown = hideWhenEmpty ? rows.filter((r) => r.status === "pending") : rows;

  return (
    <section aria-label="Research requests from academies, universities and museums" className="border border-border rounded-sm p-5 space-y-4 mb-6">
      <div className="flex items-center gap-2">
        <GraduationCap className="h-5 w-5" />
        <h3 className="text-lg font-medium">Research requests from academies, universities & museums</h3>
      </div>
      <p className="text-sm text-muted-foreground">
        An employee of an art academy, university or museum may ask to read your catalogue for research. You decide, and you can withdraw access at any time.
        They can see your works with pictures, titles, years, materials, sizes and series. Prices, locations, buyers, provenance and private notes are never shown.
      </p>
      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">Could not load research requests.</p>}
      {!isLoading && !error && shown.length === 0 && <p className="text-sm text-muted-foreground">No requests at the moment.</p>}
      <ul className="space-y-3">
        {shown.map((r) => (
          <li key={r.request_id} className="border border-border rounded-sm p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{r.institution_name}</span>
              <Badge variant="outline">{r.institution_kind === "museum" ? "Museum" : "Art academy / university"}</Badge>
              {(r.institution_city || r.institution_country) && (
                <span className="text-sm text-muted-foreground">{[r.institution_city, r.institution_country].filter(Boolean).join(", ")}</span>
              )}
              <Badge variant={r.status === "approved" ? "default" : "secondary"}>{r.status === "approved" ? "Access approved" : "Awaiting your decision"}</Badge>
            </div>
            <p className="text-sm">Requested by {r.requester_name || r.requester_email || "an employee"}{r.requester_name && r.requester_email ? ` (${r.requester_email})` : ""}</p>
            <p className="text-sm"><span className="text-muted-foreground">Research purpose: </span>{r.purpose}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {r.status === "pending" ? (
                <>
                  <Button size="sm" disabled={act.isPending} onClick={() => act.mutate({ id: r.request_id, action: "approve" })}>Approve access</Button>
                  <Button size="sm" variant="outline" disabled={act.isPending} onClick={() => act.mutate({ id: r.request_id, action: "decline" })}>Decline</Button>
                </>
              ) : (
                <Button size="sm" variant="outline" disabled={act.isPending} onClick={() => act.mutate({ id: r.request_id, action: "revoke" })}>Withdraw access</Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
