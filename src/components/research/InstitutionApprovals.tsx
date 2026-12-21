import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

/** Foundation list of registered academies, universities and museums; only GARF approves one before its staff can ask artists for access. */
export default function InstitutionApprovals() {
  const client = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["institutions-admin"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_institutions_admin");
      if (error) throw error;
      return data ?? [];
    },
  });
  const decide = useMutation({
    mutationFn: async ({ id, approve }: { id: string; approve: boolean }) => {
      const { error } = await supabase.rpc("decide_institution", { _institution_id: id, _approve: approve });
      if (error) throw error;
      return approve;
    },
    onSuccess: (approve) => { toast.success(approve ? "Institution approved" : "Institution declined"); client.invalidateQueries({ queryKey: ["institutions-admin"] }); },
    onError: (e: Error) => toast.error(e.message || "Could not save"),
  });
  const { data: me } = useQuery({ queryKey: ["institutions-admin-me"], queryFn: async () => (await supabase.auth.getUser()).data.user?.email?.toLowerCase() ?? null });
  const rows = data ?? [];
  return (
    <section className="border border-border rounded-sm p-6 space-y-4">
      <h2 className="text-lg font-medium">Art Academies, Universities & Museums ({rows.length})</h2>
      <p className="text-sm text-muted-foreground">An approved institution's employees can search artists by name and ask each artist for research access. Artists always decide themselves.</p>
      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">Could not load institutions.</p>}
      {!isLoading && !error && rows.length === 0 && <p className="text-sm text-muted-foreground">No art academy, university or museum has registered yet.</p>}
      <ul className="space-y-3">
        {rows.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 border border-border rounded-sm p-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{i.name}</span>
                <Badge variant="outline">{i.kind === "museum" ? "Museum" : "Art academy / university"}</Badge>
                <Badge variant={i.status === "approved" ? "default" : "secondary"}>{i.status === "pending" ? "Awaiting approval" : i.status === "approved" ? "Approved" : "Declined"}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{[i.city, i.country, i.website].filter(Boolean).join(" · ") || "No details given"}</p>
              <p className="text-sm text-muted-foreground">Registered by {i.owner_name || "—"}{i.owner_email ? ` (${i.owner_email})` : ""} · {i.staff_count} employee{Number(i.staff_count) === 1 ? "" : "s"} added</p>
            </div>
            {!!me && i.owner_email?.toLowerCase() === me ? <p className="text-sm text-muted-foreground">Registered by you; another GARF person must decide.</p> : (
            <div className="flex gap-2">
              {i.status !== "approved" && <Button size="sm" disabled={decide.isPending} onClick={() => decide.mutate({ id: i.id, approve: true })}>Approve</Button>}
              {i.status !== "declined" && <Button size="sm" variant="outline" disabled={decide.isPending} onClick={() => decide.mutate({ id: i.id, approve: false })}>{i.status === "approved" ? "Withdraw approval" : "Decline"}</Button>}
            </div>)}
          </li>
        ))}
      </ul>
    </section>
  );
}
