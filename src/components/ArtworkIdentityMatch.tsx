import { useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { collectionReference, displayArtworkNumber, formatArtworkNumber, type ArtworkIdentity } from "@/lib/artworkIdentity";
import { toast } from "sonner";
import { ShieldCheck, Sparkles } from "lucide-react";
import { resolveImageUrl } from "@/lib/uploadOptimizedImage";

export function ArtworkIdentityNumber({ work }: { work: ArtworkIdentity }) {
  return <span className="inline-flex flex-wrap items-center gap-2">
    <span className="font-mono">{displayArtworkNumber(work)}</span>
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
  const [allowPhotoCopy, setAllowPhotoCopy] = useState(false);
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
      const { error } = await supabase.rpc("send_collector_verification_with_photo", {
        _collector_artwork_id: artworkId, _artist_id: selectedArtist, _share_name: shareName, _provenance: provenance, _allow_photo_copy: allowPhotoCopy,
      });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Work sent to the artist for verification"); void client.invalidateQueries({ queryKey: ["artwork-identity"] }); onChanged(); },
    onError: (error: Error) => toast.error(error.message),
  });
  if (!eligible) return null;
  return <section className="border border-border rounded-sm p-4 space-y-3" aria-label="Artist-approved artwork identity">
    <h2 className="font-medium">Artist-approved artwork identity</h2>
    <p className="text-sm"><ArtworkIdentityNumber work={{ ...work, role_context: "collector" }} /></p>
    {work.canonical_global_artwork_id != null ? <>
      <p className="text-sm">The artist approved this match. Both records use the artist’s GAWID.</p>
      <p className="text-xs text-muted-foreground">Collection reference: {collectionReference(work.global_artwork_id)}. Your details remain separate; the artist’s catalogue number is unchanged.</p>
    </> : <>
      <p className="text-sm text-muted-foreground">GAWID awaiting artist confirmation. Your temporary collection reference is not a GAWID. Send the saved work to the artist; they can find it in their catalogue or add it before verifying it.</p>
      {requests.isLoading ? <p>Loading match status…</p> : requests.isError ? <p role="alert">Could not load match status. <Button variant="ghost" onClick={() => requests.refetch()}>Retry</Button></p> : request?.status === "pending" ? <p className="text-sm">Awaiting the artist’s approval. Your temporary collection reference remains unchanged until the artist’s GAWID is confirmed.</p> : <>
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
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={allowPhotoCopy} onChange={e => setAllowPhotoCopy(e.target.checked)} />Allow the artist to copy my shared photograph into their catalogue</label>
          <p className="text-xs text-muted-foreground">This permission is optional. The artist may keep a separate copy for a new catalogue work and later replace it with their own photograph. New copies start with photo protection enabled; the artist controls whether to show them publicly. Only allow this if you have permission to share the photograph for this use.</p>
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
    <p className="text-sm text-muted-foreground">Only you can verify these works. Choose the matching work in your catalogue, or add it as a new work. Verification gives the collector your GAWID; your catalogue number never changes and their private collection details remain separate.</p>
    {pending.map(r => <ArtistVerificationReview key={r.id} request={r} userId={userId} />)}
    {requests.hasNextPage && <Button variant="outline" disabled={requests.isFetchingNextPage} onClick={() => requests.fetchNextPage()}>{requests.isFetchingNextPage ? "Loading…" : "Load more matches"}</Button>}
  </section>;
}


interface PhotoSuggestion { artwork_id: string; title: string | null; year: number | null; series: string | null; global_artwork_id: number | null; image_url: string | null; confidence: number; reason: string }

/** Text typed by the artist, made safe to place inside a quoted filter value. */
export function catalogueSearchFilter(search: string): string | null {
  const term = search.replace(/[%_"\\]/g, "").trim();
  return term ? `title.ilike."%${term}%",series.ilike."%${term}%"` : null;
}

type IdentityRequest = import("@/integrations/supabase/types").Database["public"]["Tables"]["artwork_identity_requests"]["Row"];

function ArtistVerificationReview({ request, userId }: { request: IdentityRequest; userId: string }) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const [manualSearch, setManualSearch] = useState(false);
  const [adding, setAdding] = useState(false);
  const [usePhoto, setUsePhoto] = useState(false);
  const navigate = useNavigate();
  const client = useQueryClient();
  const details = request.collector_details as Record<string, string | number | boolean | null>;
  const catalogue = useInfiniteQuery({
    queryKey: ["identity-catalogue", userId, search], initialPageParam: 0,
    enabled: manualSearch && !!catalogueSearchFilter(search),
    queryFn: async ({ pageParam }) => {
      let query = supabase.from("artworks").select("id,title,year,series,global_artwork_id,artwork_images(storage_path,web_storage_path,display_order)")
        .eq("owner_id", userId).eq("role_context", "artist");
      const filter = catalogueSearchFilter(search);
      if (filter) query = query.or(filter);
      const { data, error } = await query.order("created_at", { ascending: false }).order("id").range(pageParam, pageParam + 19);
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
      if (adding && usePhoto) {
        const { data, error } = await supabase.functions.invoke("copy-collector-photo", { body: { request_id: request.id } });
        if (error) {
          const body = await (error as { context?: Response }).context?.json?.().catch(() => null);
          throw new Error(typeof body?.error === "string" ? body.error : "Could not confirm the photograph was saved. Refresh the request status before trying again.");
        }
        if (!data?.artwork_id) throw new Error("Could not confirm the new work was saved. Please refresh the request status before trying again.");
        return data.artwork_id as string;
      }
      const { data, error } = await supabase.rpc("verify_collector_artwork", { _request_id: request.id, _artist_artwork_id: adding ? null : selected });
      if (error) throw error;
      return data;
    },
    onSuccess: (id, approve) => {
      toast.success(approve ? "Work verified with your GAWID" : "Request declined");
      void client.invalidateQueries({ queryKey: ["artwork-identity"] });
      void client.invalidateQueries({ queryKey: ["identity-catalogue"] });
      void client.invalidateQueries({ queryKey: ["artworks"] });
      void client.invalidateQueries({ queryKey: ["storage-status"] });
      if (approve && adding && id) navigate(`/artwork/${id}`);
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const suggest = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("suggest-identity-match", { body: { request_id: request.id } });
      if (error) {
        const body = await (error as { context?: Response }).context?.json?.().catch(() => null);
        throw new Error(typeof body?.error === "string" ? body.error : "Could not compare the photograph. You can still search your catalogue.");
      }
      return (data?.suggestions || []) as PhotoSuggestion[];
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const pick = (id: string) => { setSelected(id); setAdding(false); };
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
    {image && <div className="space-y-2">
      <Button variant="outline" disabled={suggest.isPending} onClick={() => suggest.mutate()}><Sparkles aria-hidden="true" className="w-4 h-4 mr-2" />{suggest.isPending ? "Comparing with your catalogue…" : "Suggest matches from the photograph"}</Button>
      <p className="text-xs text-muted-foreground">Photograph suggestions run only when you press this button. Nothing is selected or verified automatically.</p>
      {suggest.isPending && <p className="text-xs text-muted-foreground">This can take up to half a minute.</p>}
      {suggest.isSuccess && (suggest.data.length ? <div className="space-y-2" role="group" aria-label="Suggested from the photograph">
        <p className="text-sm font-medium">Suggested from the photograph</p>
        {suggest.data.map(s => <div key={s.artwork_id} className="flex items-center gap-3 text-sm border border-foreground p-2">
          <label className="flex flex-1 items-center gap-3"><input type="radio" name={`suggestion-${request.id}`} checked={!adding && selected === s.artwork_id} onChange={() => pick(s.artwork_id)} />
            {s.image_url && <img src={s.image_url} alt="" loading="lazy" className="w-16 h-16 object-contain border border-border shrink-0" />}
            <span><span className="block">{s.title || "Untitled"} · {s.year || "Undated"} · {formatArtworkNumber(s.global_artwork_id)}</span>
              <span className="block text-xs text-muted-foreground">{s.confidence >= 0.8 ? "Strong visual match" : "Possible match"}{s.series ? ` · ${s.series}` : ""} — {s.reason}</span></span></label>
          <Link className="underline shrink-0" to={`/artwork/${s.artwork_id}/view`}>View artwork</Link>
        </div>)}
        <p className="text-xs text-muted-foreground">These are photograph-based suggestions and can be wrong. Compare the photographs yourself, select a work, then verify only if you recognise it.</p>
      </div> : <p className="text-sm">No likely match was found from the photograph. Use manual search, or add this as a new work.</p>)}
    </div>}
    <Button variant="outline" aria-expanded={manualSearch} aria-controls={`manual-search-${request.id}`} onClick={() => setManualSearch(!manualSearch)}>{manualSearch ? "Hide manual search" : "Search my catalogue manually"}</Button>
    {manualSearch && <div id={`manual-search-${request.id}`} className="space-y-3">
    <Label htmlFor={`catalogue-search-${request.id}`}>Find this work in your catalogue</Label>
    <Input id={`catalogue-search-${request.id}`} autoComplete="off" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title or series" />
    {!catalogueSearchFilter(search) ? <p className="text-sm text-muted-foreground">Enter a title or series to find this work. Your full catalogue is not shown here.</p> : catalogue.isLoading ? <p>Searching your catalogue…</p> : catalogue.isError ? <p role="alert">Could not search your catalogue. <Button variant="ghost" onClick={() => catalogue.refetch()}>Retry</Button></p> : <div className="max-h-96 overflow-y-auto space-y-2" role="group" aria-label="Manual catalogue search results">
      {catalogue.data?.pages.flat().map(a => {
        const photo = [...(a.artwork_images || [])].sort((x, y) => (x.display_order ?? 0) - (y.display_order ?? 0))[0];
        return <div key={a.id} className="flex items-center gap-3 text-sm border border-border p-2">
        <label className="flex flex-1 items-center gap-3"><input type="radio" name={`catalogue-${request.id}`} checked={!adding && selected === a.id} onChange={() => pick(a.id)} />
          {photo ? <img src={resolveImageUrl(photo, "artwork-images", "artwork-images-web")} alt="" loading="lazy" className="w-16 h-16 object-contain border border-border shrink-0" /> : <span className="w-16 h-16 border border-border shrink-0 flex items-center justify-center text-[10px] text-muted-foreground">No photo</span>}
          <span><span className="block">{a.title} · {a.year || "Undated"} · {formatArtworkNumber(a.global_artwork_id)}</span>{a.series && <span className="block text-xs text-muted-foreground">{a.series}</span>}</span></label>
        <Link className="underline shrink-0" to={`/artwork/${a.id}/view`}>View artwork</Link>
      </div>; })}
      {!catalogue.data?.pages.flat().length && <p className="text-sm">No matching works found in your catalogue.</p>}
      {catalogue.hasNextPage && <Button variant="outline" disabled={catalogue.isFetchingNextPage} onClick={() => catalogue.fetchNextPage()}>Load more catalogue works</Button>}
    </div>}
    </div>}
    <label className="flex gap-2 items-center text-sm"><input type="radio" name={`catalogue-${request.id}`} checked={adding} onChange={() => setAdding(true)} />Not yet in my catalogue — add this as a new work</label>
    {adding && <div className="space-y-2">
      <p className="text-xs text-muted-foreground">Verification creates a catalogue record using the submitted title, year, medium, support and dimensions. You can then correct or complete details and add your own photographs.</p>
      {image && details.allow_photo_copy === true ? <>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={usePhoto} disabled={decision.isPending} onChange={e => setUsePhoto(e.target.checked)} />Use the collector’s photograph for this new work</label>
        <p className="text-xs text-muted-foreground">The collector permitted copying. A separate copy counts toward your storage allowance and stays out of public image views until you choose to prepare a preview or remove protection in the editor. You can replace it with your own photograph later; your GAWID and the collector’s original photograph stay unchanged.</p>
      </> : <p className="text-xs text-muted-foreground">{image ? "The collector has not permitted copying this photograph. It stays in the request; you can add your own photograph." : "No photograph is available to copy. You can add your own photograph."}</p>}
    </div>}
    <p className="text-xs text-muted-foreground">Verify only if you recognise this as your work. This records your verification of the identity match, not an independent certificate of authenticity.</p>
    <div className="flex flex-wrap gap-2"><Button disabled={decision.isPending || (!selected && !adding)} onClick={() => decision.mutate(true)}>{decision.isPending ? "Saving…" : adding ? "Add to my catalogue and verify" : "Verify selected work"}</Button><Button variant="outline" disabled={decision.isPending} onClick={() => decision.mutate(false)}>Decline request</Button></div>
  </article>;
}
