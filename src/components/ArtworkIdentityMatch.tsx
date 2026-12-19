import { useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { artworkNumber, formatArtworkNumber, type ArtworkIdentity } from "@/lib/artworkIdentity";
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
  const [artist, setArtist] = useState("");
  const [shareName, setShareName] = useState(false);
  const [provenance, setProvenance] = useState("");
  const client = useQueryClient();
  const eligible = userId === ownerId && roleContext === "collector";
  const requests = useRequests(eligible ? userId : null, "collector_artwork_id", artworkId);
  const request = requests.data?.[0];
  const artists = useQuery({
    queryKey: ["identity-artists", userId, artworkId], enabled: eligible && work.canonical_global_artwork_id == null,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("find_identity_artists", { _collector_artwork_id: artworkId });
      if (error) throw error;
      return data;
    },
  });
  const selectedArtist = artist || (artists.data?.length === 1 ? artists.data[0].user_id : "");
  const propose = useMutation({
    mutationFn: async () => {
      if (!selectedArtist) throw new Error("Choose the artist who made this work.");
      const { error } = await supabase.rpc("send_collector_verification", {
        _collector_artwork_id: artworkId, _artist_id: selectedArtist, _share_name: shareName, _provenance: provenance,
      });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Work sent to the artist for verification"); void client.invalidateQueries({ queryKey: ["artwork-identity"] }); onChanged(); },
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
      <p className="text-sm text-muted-foreground">Send the saved work to the artist. You do not need their artwork number. The artist can find it in their catalogue or add it before verifying it.</p>
      {requests.isLoading ? <p>Loading match status…</p> : requests.isError ? <p role="alert">Could not load match status. <Button variant="ghost" onClick={() => requests.refetch()}>Retry</Button></p> : request?.status === "pending" ? <p className="text-sm">Awaiting the artist’s approval. Your original number remains unchanged.</p> : <>
        {request?.status === "rejected" && <p className="text-sm">The artist declined the request. You may send it again.</p>}
        {artists.isLoading ? <p>Looking for a registered artist with the same name…</p> : artists.isError ? <p role="alert">Could not check registered artists. <Button variant="ghost" onClick={() => artists.refetch()}>Retry</Button></p> : !artists.data?.length ? <p className="text-sm">No registered artist has the same name as the artist saved on this work. Check the spelling in your saved record. If they have not joined GARF, you can invite them to register.</p> : <>
          <p className="text-sm font-medium">GARF has {artists.data.length === 1 ? "an artist" : "artists"} with the same name as the artist in your collection. A name match alone is not verification — choose the person who made your work.</p>
          {artists.data.map(a => <label key={a.user_id} className="flex items-center gap-2 text-sm border border-border p-3">
            <input type="radio" name={`identity-artist-${artworkId}`} checked={selectedArtist === a.user_id} onChange={() => setArtist(a.user_id)} />
            <span>{a.full_name} · GAR-{String(a.global_artist_id).padStart(8, "0")}</span>
          </label>)}
          <Label htmlFor={`identity-provenance-${artworkId}`}>Provenance to share with the artist (optional)</Label>
          <Input id={`identity-provenance-${artworkId}`} autoComplete="off" maxLength={4000} value={provenance} onChange={e => setProvenance(e.target.value)} placeholder="For example: acquired from the artist’s gallery in 2019" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={shareName} onChange={e => setShareName(e.target.checked)} />Share my name with the artist</label>
          <p className="text-xs text-muted-foreground">Sending shares the saved title, year, medium, support, dimensions and an available unprotected photo, plus only the provenance and name you choose to share here. Prices and private ownership notes are not shared. Save artwork changes before sending.</p>
          <Button onClick={() => propose.mutate()} disabled={propose.isPending || !selectedArtist}>{propose.isPending ? "Sending…" : "Send work to artist"}</Button>
        </>}
      </>}
    </>}
  </section>;
}

export function ArtistArtworkIdentityInbox({ userId }: { userId: string }) {
  const requests = useInfiniteQuery({
    queryKey: ["artwork-identity", userId, "artist-inbox"], initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const { data, error } = await supabase.from("artwork_identity_requests").select("*").eq("artist_id", userId).eq("status", "pending").order("created_at", { ascending: false }).order("id").range(pageParam, pageParam + 49);
      if (error) throw error;
      return data;
    },
    getNextPageParam: (lastPage, _pages, lastOffset) => lastPage.length > 0 ? lastOffset + lastPage.length : undefined,
  });
  const pending = requests.data?.pages.flat() || [];
  if (requests.isLoading) return <p className="text-sm">Loading artwork matches…</p>;
  if (requests.isError) return <p role="alert">Could not load artwork matches. <Button variant="ghost" onClick={() => requests.refetch()}>Retry</Button></p>;
  if (!pending.length) return null;
  return <section className="my-4 border border-border rounded-sm p-4 space-y-4" aria-label="Collector artwork matches">
    <h2 className="font-medium">Collector artwork matches</h2>
    <p className="text-sm text-muted-foreground">Only you can verify these works. Choose the matching work in your catalogue, or add it as a new work. Verification connects the collector’s GAWID to yours and keeps their private collection details separate.</p>
    {pending.map(r => <ArtistVerificationReview key={r.id} request={r} userId={userId} />)}
    {requests.hasNextPage && <Button variant="outline" disabled={requests.isFetchingNextPage} onClick={() => requests.fetchNextPage()}>{requests.isFetchingNextPage ? "Loading…" : "Load more matches"}</Button>}
  </section>;
}


type IdentityRequest = import("@/integrations/supabase/types").Database["public"]["Tables"]["artwork_identity_requests"]["Row"];

function ArtistVerificationReview({ request, userId }: { request: IdentityRequest; userId: string }) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(request.artist_artwork_id || "");
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();
  const client = useQueryClient();
  const details = request.collector_details as Record<string, string | number | null>;
  const catalogue = useInfiniteQuery({
    queryKey: ["identity-catalogue", userId, search], initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const { data, error } = await supabase.from("artworks").select("id,title,year,global_artwork_id")
        .eq("owner_id", userId).eq("role_context", "artist").ilike("title", `%${search.replace(/[%,_]/g, "")}%`)
        .order("created_at", { ascending: false }).order("id").range(pageParam, pageParam + 19);
      if (error) throw error;
      return data;
    },
    getNextPageParam: (last, _pages, offset) => last.length > 0 ? offset + last.length : undefined,
  });
  const decision = useMutation({
    mutationFn: async (approve: boolean) => {
      if (!approve) {
        const { error } = await supabase.rpc("decide_artwork_identity", { _request_id: request.id, _approve: false });
        if (error) throw error;
        return null;
      }
      if (!selected && !adding) throw new Error("Choose an existing work or add this as a new work.");
      const { data, error } = await supabase.rpc("verify_collector_artwork", { _request_id: request.id, _artist_artwork_id: adding ? null : selected });
      if (error) throw error;
      return data;
    },
    onSuccess: (id, approve) => {
      toast.success(approve ? "Work verified with your GAWID" : "Request declined");
      void client.invalidateQueries({ queryKey: ["artwork-identity"] });
      void client.invalidateQueries({ queryKey: ["identity-catalogue"] });
      if (approve && adding && id) navigate(`/artwork/${id}`);
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const imagePath = details.image_web_path || details.image_path;
  const image = imagePath ? supabase.storage.from(details.image_web_path ? "artwork-images-web" : "artwork-images").getPublicUrl(String(imagePath)).data.publicUrl : null;
  return <article className="border-t border-border pt-4 space-y-3" aria-label={`Verify ${details.title || "Untitled"}`}>
    <div className="flex flex-wrap gap-4">
      {image && <img src={image} alt={`Collector’s photograph of ${details.title || "the work"}`} className="w-36 h-36 object-contain border border-border" />}
      <div className="space-y-1">
        <h3 className="font-medium">{details.title || "Untitled"}</h3>
        <p className="text-sm text-muted-foreground">{[details.year, details.medium, details.support].filter(Boolean).join(" · ")}</p>
        {(details.width || details.height) && <p className="text-sm">{[details.height, details.width, details.depth].filter(v => v != null).join(" × ")} cm</p>}
        <p className="text-sm">Collector: {details.collector_name || "Name not shared"}</p>
        <p className="text-sm whitespace-pre-wrap">Provenance shared by collector: {details.shared_provenance || "Not supplied"}</p>
        {!image && <p className="text-xs text-muted-foreground">No unprotected photograph was shared.</p>}
      </div>
    </div>
    <Label htmlFor={`catalogue-search-${request.id}`}>Find this work in your catalogue</Label>
    <Input id={`catalogue-search-${request.id}`} autoComplete="off" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title" />
    {catalogue.isLoading ? <p>Loading your catalogue…</p> : catalogue.isError ? <p role="alert">Could not load your catalogue. <Button variant="ghost" onClick={() => catalogue.refetch()}>Retry</Button></p> : <div className="max-h-60 overflow-y-auto space-y-2">
      {catalogue.data?.pages.flat().map(a => <div key={a.id} className="flex items-center gap-2 text-sm border border-border p-2">
        <label className="flex flex-1 items-center gap-2"><input type="radio" name={`catalogue-${request.id}`} checked={!adding && selected === a.id} onChange={() => { setSelected(a.id); setAdding(false); }} /><span>{a.title} · {a.year || "Undated"} · {formatArtworkNumber(a.global_artwork_id)}</span></label>
        <Link className="underline shrink-0" to={`/artwork/${a.id}/view`}>View artwork</Link>
      </div>)}
      {!catalogue.data?.pages.flat().length && <p className="text-sm">No matching works found in your catalogue.</p>}
      {catalogue.hasNextPage && <Button variant="outline" disabled={catalogue.isFetchingNextPage} onClick={() => catalogue.fetchNextPage()}>Load more catalogue works</Button>}
    </div>}
    <label className="flex gap-2 items-center text-sm"><input type="radio" name={`catalogue-${request.id}`} checked={adding} onChange={() => setAdding(true)} />Not yet in my catalogue — add this as a new work</label>
    {adding && <p className="text-xs text-muted-foreground">Verification creates a private catalogue record using the submitted title, year, medium, support and dimensions. You will then open it to correct or complete details and add your own photographs. The collector’s photo remains in this request, not copied into your archive.</p>}
    <p className="text-xs text-muted-foreground">Verify only if you recognise this as your work. This records your verification of the identity match, not an independent certificate of authenticity.</p>
    <div className="flex flex-wrap gap-2"><Button disabled={decision.isPending || (!selected && !adding)} onClick={() => decision.mutate(true)}>{decision.isPending ? "Saving…" : adding ? "Add to my catalogue and verify" : "Verify selected work"}</Button><Button variant="outline" disabled={decision.isPending} onClick={() => decision.mutate(false)}>Decline request</Button></div>
  </article>;
}
