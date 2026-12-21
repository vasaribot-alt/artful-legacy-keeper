import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { School } from "lucide-react";

/** The student's own control over what their academy sees: share or hide their name, or leave the list. Hidden when they joined no academy. */
export function MyAcademies() {
  const client = useQueryClient();
  const { data } = useQuery({
    queryKey: ["my-academies"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_my_academies");
      if (error) throw error;
      return data ?? [];
    },
  });
  const done = () => client.invalidateQueries({ queryKey: ["my-academies"] });
  const share = useMutation({
    mutationFn: async ({ id, value }: { id: string; value: boolean }) => {
      const { error } = await supabase.rpc("set_academy_name_sharing", { _institution_id: id, _share_name: value });
      if (error) throw error;
      return value;
    },
    onSuccess: (value) => { toast.success(value ? "Your name is now shared" : "Your name is no longer shared"); done(); },
    onError: (e: Error) => toast.error(e.message || "Could not save your choice"),
  });
  const leave = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.rpc("leave_academy", { _institution_id: id }); if (error) throw error; },
    onSuccess: () => { toast.success("You have left the academy's list"); done(); },
    onError: (e: Error) => toast.error(e.message || "Could not leave the list"),
  });
  if (!data || data.length === 0) return null;
  const busy = share.isPending || leave.isPending;

  return (
    <section aria-label="Your academy" className="border border-border rounded-sm p-5 space-y-4 mb-6">
      <div className="flex items-center gap-2">
        <School className="h-5 w-5" />
        <h3 className="text-lg font-medium">Your academy</h3>
      </div>
      <p className="text-sm text-muted-foreground">
        You registered through an academy's link. The academy can see only your name, and only if you allow it. It cannot see your works unless it asks and you approve.
      </p>
      <ul className="space-y-3">
        {data.map((a) => (
          <li key={a.institution_id} className="border border-border rounded-sm p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">{a.name}</p>
              <p className="text-sm text-muted-foreground">{a.share_name ? "Your name is shared with this academy." : "Your name is not shared with this academy."}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={busy} onClick={() => share.mutate({ id: a.institution_id, value: !a.share_name })}>
                {a.share_name ? "Stop sharing my name" : "Share my name"}
              </Button>
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => leave.mutate(a.institution_id)}>Leave list</Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
