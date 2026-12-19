import { useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { artworkNumber, formatArtworkNumber, parseArtworkNumber, type ArtworkIdentity } from "@/lib/artworkIdentity";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";

export function ArtworkIdentityNumber({ work }: { work: ArtworkIdentity }) {
  return <span className="inline-flex flex-wrap items-center gap-2">
    <span className="font-mono">{formatArtworkNumber(artworkNumber(work))}</span>
    {work.canonical_global_artwork_id != null && <span
      role="img"
      aria-label="Artist verified: artwork match approved"
      title="The artist approved this artwork match. This is not an independent certificate of authenticity."
      className="inline-flex items-center gap-1 rounded-sm bg-foreground text-background text-[10px] px-1.5 py-0.5 font-medium tracking-wide"
    >
      <ShieldCheck aria-hidden="true" className="w-3 h-3" />
      <span>Artist verified</span>
    </span>}
  </span>;
}

function useRequests(userId: string | null, column: "collector_artwork_id" | "artist_id", value: string) {
  return useQuery({
    queryKey: ["artwork-identity", userId, column, value], enabled: !!userId && !!value,
    queryFn: async () => {
      const { data, error } = await supabase.from("artwork_identity_requests").select("*").eq(column, value).order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return data;
    },
  });
}

export function CollectorArtworkIdentity({ artworkId, userId, ownerId, roleContext, work, onChanged }: {
  artworkId: string; userId: string | null; ownerId: string; roleContext: string; work: ArtworkIdentity; onChanged: () => void;
}) {
  const [number, setNumber] = useState("");
  const client = useQueryClient();
  const eligible = userId === ownerId && roleContext === "collector";
  const requests = useRequests(eligible ? userId : null, "collector_artwork_id", artworkId);
  const request = requests.data?.[0];
  const propose = useMutation({
    mutationFn: async () => {
      const parsed = parseArtworkNumber(number);
      if (parsed == null) throw new Error("Enter the artist’s GAWID number.");
      const { error } = await supabase.rpc("propose_artwork_identity", { _collector_artwork_id: artworkId, _artist_number: parsed });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Match sent to the artist for approval"); void client.invalidateQueries({ queryKey: ["artwork-identity"] }); onChanged(); },
    onError: (error: Error) => toast.error(error.message),
  });
  if (!eligible) return null;
  return <section className="border border-border rounded-sm p-4 space-y-3" aria-label="Artist-approved artwork identity">
    <h2 className="font-medium">Artist-approved artwork identity</h2>
    <p className="text-sm"><ArtworkIdentityNumber work={work} /></p>
    {work.canonical_global_artwork_id != null ? <>
      <p className="text-sm">The artist approved this match. Both records use the artist’s GAWID.</p>
      <p className="text-xs text-muted-foreground">Original collection record: {formatArtworkNumber(work.global_artwork_id)}. Your details remain separate.</p>
    </> : <>
      <p className="text-sm text-muted-foreground">Enter the number from the artist’s catalogue. Your number changes only after the artist approves.</p>
      {requests.isLoading ? <p>Loading match status…</p> : requests.isError ? <p role="alert">Could not load match status. <Button variant="ghost" onClick={() => requests.refetch()}>Retry</Button></p> : request?.status === "pending" ? <p className="text-sm">Awaiting the artist’s approval. Your original number remains unchanged.</p> : <>
        {request?.status === "rejected" && <p className="text-sm">The artist declined the match. You may submit a different number.</p>}
        <Label htmlFor={`artist-number-${artworkId}`}>Artist’s GAWID number</Label>
        <Input id={`artist-number-${artworkId}`} autoComplete="off" value={number} onChange={e => setNumber(e.target.value)} placeholder="GAWID-00100539" />
        <p className="text-xs text-muted-foreground">Sending shares this record’s saved title, year, medium and support with the artist for comparison. No prices or private ownership notes are shared.</p>
        <Button onClick={() => propose.mutate()} disabled={propose.isPending || parseArtworkNumber(number) == null}>{propose.isPending ? "Sending…" : "Send match to artist"}</Button>
      </>}
    </>}
  </section>;
}

export function ArtistArtworkIdentityInbox({ userId }: { userId: string }) {
  const client = useQueryClient();
  const requests = useInfiniteQuery({
    queryKey: ["artwork-identity", userId, "artist-inbox"], initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const { data, error } = await supabase.from("artwork_identity_requests").select("*").eq("artist_id", userId).eq("status", "pending").order("created_at", { ascending: false }).order("id").range(pageParam, pageParam + 49);
      if (error) throw error;
      return data;
    },
    getNextPageParam: (lastPage, _pages, lastOffset) => lastPage.length === 50 ? lastOffset + lastPage.length : undefined,
  });
  const pending = requests.data?.pages.flat() || [];
  const targets = useQuery({
    queryKey: ["identity-targets", userId, pending.map(r => r.artist_artwork_id)], enabled: !!pending.length,
    queryFn: async () => {
      const ids = [...new Set(pending.map(r => r.artist_artwork_id))];
      const records: { id: string; title: string; year: number | null; medium: string | null; support: string | null; global_artwork_id: number }[] = [];
      for (let offset = 0; offset < ids.length; offset += 100) {
        const { data, error } = await supabase.from("artworks").select("id,title,year,medium,support,global_artwork_id").eq("owner_id", userId).eq("role_context", "artist").in("id", ids.slice(offset, offset + 100));
        if (error) throw error;
        records.push(...data);
      }
      return records;
    },
  });
  const decide = useMutation({
    mutationFn: async ({ id, approve }: { id: string; approve: boolean }) => {
      const { error } = await supabase.rpc("decide_artwork_identity", { _request_id: id, _approve: approve });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Match decision saved"); void client.invalidateQueries({ queryKey: ["artwork-identity"] }); },
    onError: (error: Error) => toast.error(error.message),
  });
  if (requests.isLoading) return <p className="text-sm">Loading artwork matches…</p>;
  if (requests.isError) return <p role="alert">Could not load artwork matches. <Button variant="ghost" onClick={() => requests.refetch()}>Retry</Button></p>;
  if (!pending.length) return null;
  return <section className="my-4 border border-border rounded-sm p-4 space-y-4" aria-label="Collector artwork matches">
    <h2 className="font-medium">Collector artwork matches</h2>
    <p className="text-sm text-muted-foreground">Only you can approve these matches. Approval connects the GAWID; it does not change either record’s details or certify authenticity.</p>
    {targets.isError && <p role="alert">Could not load your catalogue records. <Button variant="ghost" onClick={() => targets.refetch()}>Retry</Button></p>}
    {pending.map(r => {
      const target = targets.data?.find(a => a.id === r.artist_artwork_id);
      const details = r.collector_details as Record<string, string | number | null>;
      return <article key={r.id} className="border-t border-border pt-3 space-y-2">
        <p className="text-sm font-medium">Your catalogue: {target ? `${target.title} · ${formatArtworkNumber(target.global_artwork_id)}` : "Loading catalogue record…"}</p>
        {target && <p className="text-sm text-muted-foreground">{[target.year, target.medium, target.support].filter(Boolean).join(" · ")} <Link className="underline" to={`/artwork/${target.id}/view`}>View your artwork</Link></p>}
        <p className="text-sm">Collector’s saved record: {details.title || "Untitled"} · {formatArtworkNumber(Number(details.number))}</p>
        <p className="text-sm text-muted-foreground">{[details.year, details.medium, details.support].filter(Boolean).join(" · ")}</p>
        <div className="flex gap-2"><Button disabled={decide.isPending || !target} onClick={() => decide.mutate({ id: r.id, approve: true })}>Approve match</Button><Button variant="outline" disabled={decide.isPending} onClick={() => decide.mutate({ id: r.id, approve: false })}>Decline match</Button></div>
      </article>;
    })}
    {requests.hasNextPage && <Button variant="outline" disabled={requests.isFetchingNextPage} onClick={() => requests.fetchNextPage()}>{requests.isFetchingNextPage ? "Loading…" : "Load more matches"}</Button>}
  </section>;
}
