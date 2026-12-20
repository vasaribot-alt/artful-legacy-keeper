import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { chosenArtist, planBulkVerification, sendBulkVerification, type BulkResult, type BulkWork } from "@/lib/bulkArtistVerification";

const count = (n: number) => `${n} work${n === 1 ? "" : "s"}`;
const gar = (n: number) => `GAR-${String(n).padStart(8, "0")}`;

export function SendWorksToArtistDialog({ open, onOpenChange, works, userId }: {
  open: boolean; onOpenChange: (open: boolean) => void; works: BulkWork[]; userId: string;
}) {
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [shareName, setShareName] = useState(false);
  const [allowPhotoCopy, setAllowPhotoCopy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<BulkResult | null>(null);
  const client = useQueryClient();
  const ids = works.map(w => w.id).sort().join(",");
  useEffect(() => { if (open) { setChoices({}); setShareName(false); setAllowPhotoCopy(false); setResult(null); setProgress(0); } }, [open, ids]);
  const plan = useQuery({
    queryKey: ["bulk-identity-plan", userId, ids], enabled: open && works.length > 0, staleTime: 0, gcTime: 0,
    queryFn: () => planBulkVerification(works, userId),
  });
  const groups = plan.data?.groups || [];
  const ready = groups.filter(g => chosenArtist(g, choices));
  const total = ready.reduce((sum, g) => sum + g.works.length, 0);
  const send = useMutation({
    mutationFn: () => sendBulkVerification(ready, choices, shareName, setProgress, allowPhotoCopy),
    onSuccess: (outcome) => { setResult(outcome); void client.invalidateQueries({ queryKey: ["artwork-identity"] }); },
  });
  return <Dialog open={open} onOpenChange={next => { if (!send.isPending) onOpenChange(next); }}>
    <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Send works to the artist</DialogTitle>
        <DialogDescription>The artist reviews each work and decides whether to verify it. Nothing is verified automatically.</DialogDescription>
      </DialogHeader>
      {result ? <div className="space-y-3 text-sm" role="status">
        <p className="font-medium">{count(result.sent.length)} sent to the artist for verification.</p>
        {result.failed.length > 0 && <div role="alert" className="space-y-1">
          <p>{count(result.failed.length)} could not be sent:</p>
          <ul className="list-disc pl-5">{result.failed.map(f => <li key={f.work.id}>{f.work.title} — {f.message}</li>)}</ul>
        </div>}
      </div> : plan.isLoading ? <p className="text-sm">Checking the selected works…</p> : plan.isError ? <p role="alert" className="text-sm">Could not check the selected works. <Button variant="ghost" onClick={() => plan.refetch()}>Retry</Button></p> : <div className="space-y-4 text-sm">
        {groups.map(g => <fieldset key={g.key} className="border border-border p-3 space-y-2">
          <legend className="px-1 font-medium">{g.name} · {count(g.works.length)}</legend>
          {g.artists.length === 0 ? <p className="text-muted-foreground">No registered artist has this name, so these works stay in your collection unsent. Check the spelling, or invite the artist to join GARF.</p> : <>
            {g.artists.length > 1 && <p>GARF has several artists with this name. Choose the person who made these works.</p>}
            {g.artists.map(a => <label key={a.user_id} className="flex items-center gap-2">
              <input type="radio" name={`bulk-artist-${g.key}`} checked={chosenArtist(g, choices) === a.user_id} onChange={() => setChoices(c => ({ ...c, [g.key]: a.user_id }))} />
              <span>Send to {a.full_name} · {gar(a.global_artist_id)}</span>
            </label>)}
            <label className="flex items-center gap-2">
              <input type="radio" name={`bulk-artist-${g.key}`} checked={!chosenArtist(g, choices)} onChange={() => setChoices(c => ({ ...c, [g.key]: "none" }))} />
              <span>Do not send these works</span>
            </label>
            <ul className="text-xs text-muted-foreground max-h-28 overflow-y-auto list-disc pl-5">{g.works.map(w => <li key={w.id}>{w.title}</li>)}</ul>
          </>}
        </fieldset>)}
        {!groups.length && <p>None of the selected works can be sent.</p>}
        {!!plan.data && (plan.data.verified.length + plan.data.pending.length + plan.data.unnamed.length > 0) && <ul className="text-xs text-muted-foreground list-disc pl-5">
          {plan.data.verified.length > 0 && <li>{count(plan.data.verified.length)} already verified by the artist — left out.</li>}
          {plan.data.pending.length > 0 && <li>{count(plan.data.pending.length)} already awaiting the artist — left out.</li>}
          {plan.data.unnamed.length > 0 && <li>{count(plan.data.unnamed.length)} without an artist name — left out.</li>}
        </ul>}
        <label className="flex items-center gap-2"><input type="checkbox" checked={shareName} onChange={e => setShareName(e.target.checked)} />Share my name with the artist</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={allowPhotoCopy} onChange={e => setAllowPhotoCopy(e.target.checked)} />Allow the artist to copy my shared photographs into their catalogue</label>
        <p className="text-xs text-muted-foreground">Optional permission for the photographs sent with these works: the artist may use a separate copy for a new catalogue work, then replace it with their own. Copies start with photo protection enabled; the artist controls public display. Only allow this if you have permission to share the photographs for this use.</p>
        <p className="text-xs text-muted-foreground">Sending shares each work’s saved title, year, medium, support, dimensions and an available unprotected photo. Prices and private ownership notes are not shared. To add provenance, send that work on its own from its page.</p>
      </div>}
      <DialogFooter>
        {result ? <Button onClick={() => onOpenChange(false)}>Close</Button> : <>
          <Button variant="outline" disabled={send.isPending} onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button disabled={send.isPending || total === 0} onClick={() => send.mutate()}>{send.isPending ? `Sending… ${progress}/${total}` : `Send ${count(total)} to the artist`}</Button>
        </>}
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}
