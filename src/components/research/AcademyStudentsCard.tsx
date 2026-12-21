import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Copy, Users } from "lucide-react";
import { academyLinkUrl, studentSummaryText } from "@/lib/academyLink";

const PAGE = 50;

/** The academy's own student link and the students who registered through it. Names appear only when the student agreed. */
export function AcademyStudentsCard({ code }: { code: string }) {
  const [page, setPage] = useState(0);
  const link = academyLinkUrl(window.location.origin, code);
  const summary = useQuery({
    queryKey: ["academy-student-summary"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_academy_student_summary");
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      return { total: Number(row?.total ?? 0), named: Number(row?.named ?? 0) };
    },
  });
  const students = useQuery({
    queryKey: ["academy-students", page],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_academy_students", { _limit: PAGE, _offset: page * PAGE });
      if (error) throw error;
      return data ?? [];
    },
  });
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); toast.success("Link copied"); }
    catch { toast.error("Could not copy. Select the link and copy it by hand."); }
  };

  return (
    <section aria-label="Your students" className="border border-border rounded-sm p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Users className="h-5 w-5" />
        <h2 className="text-lg font-medium">Your students</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Share this link with your students. Registration is free and entirely each student's own choice.
        You see the names of students who agree to share them. This list never opens a student's works: for that, ask the artist for research access below.
      </p>
      <div className="space-y-1">
        <Label htmlFor="academy-link">Your student registration link</Label>
        <div className="flex flex-wrap gap-2">
          <Input id="academy-link" readOnly value={link} className="flex-1 min-w-[240px]" onFocus={(e) => e.currentTarget.select()} />
          <Button type="button" variant="outline" onClick={copy}><Copy className="h-4 w-4 mr-2" />Copy link</Button>
        </div>
        <p className="text-xs text-muted-foreground">
          To hand out with the link: <Link to="/invitation" className="text-foreground underline">the artist invitation in six languages</Link>.
        </p>
      </div>
      {(summary.isLoading || students.isLoading) && <p className="text-sm text-muted-foreground">Loading…</p>}
      {(summary.error || students.error) && <p className="text-sm text-destructive">Could not load your students.</p>}
      {summary.data && <p className="text-sm">{studentSummaryText(summary.data.total, summary.data.named)}</p>}
      {students.data && students.data.length > 0 && (
        <ul className="divide-y divide-border">
          {students.data.map((s) => (
            <li key={s.student_id} className="flex items-center justify-between py-2 text-sm">
              <span className="notranslate" translate="no">{s.full_name || "Name not entered"}</span>
              <span className="text-muted-foreground">Registered {new Date(s.joined_at).toLocaleDateString()}</span>
            </li>
          ))}
        </ul>
      )}
      {(page > 0 || (students.data?.length ?? 0) === PAGE) && (
        <div className="flex justify-between">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
          <Button variant="outline" size="sm" disabled={(students.data?.length ?? 0) < PAGE} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </section>
  );
}
