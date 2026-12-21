import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatGar, researchImageUrl } from "@/lib/researchAccess";
import { formatArtworkNumber } from "@/lib/artworkIdentity";
import NotFound from "./NotFound";

const PAGE = 24;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Read-only catalogue of an artist who approved this institution employee's research request. */
const InstitutionArtistView = () => {
  const { artistId } = useParams();
  const valid = !!artistId && UUID.test(artistId);
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const page = Math.max(0, Number.parseInt(params.get("p") ?? "0", 10) || 0);
  const set = (key: string, value: string) => setParams((prev) => { const next = new URLSearchParams(prev); if (value) next.set(key, value); else next.delete(key); if (key !== "p") next.delete("p"); return next; }, { replace: true });

  const artist = useQuery({
    queryKey: ["research-artist", artistId],
    enabled: valid,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_research_artist", { _artist_id: artistId! });
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
  const works = useQuery({
    queryKey: ["research-artworks", artistId, q, page],
    enabled: valid && !!artist.data,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_research_artworks", { _artist_id: artistId!, _search: q, _limit: PAGE, _offset: page * PAGE });
      if (error) throw error;
      return data ?? [];
    },
  });

  if (!valid) return <NotFound />;
  return (
    <AppLayout title="Research access">
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <Link to="/institution" className="text-sm underline">← Back to artists</Link>
        {artist.isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {(artist.error || (artist.isSuccess && !artist.data)) && (
          <p className="text-sm">This artist has not approved access for you, or the access has ended. You can ask again from the artist list.</p>
        )}
        {artist.data && (
          <>
            <header className="space-y-1">
              <h2 className="text-3xl notranslate" translate="no">{artist.data.full_name}</h2>
              <p className="text-sm text-muted-foreground">{[formatGar(artist.data.global_artist_id), artist.data.nationality, artist.data.birth_year ? `b. ${artist.data.birth_year}` : ""].filter(Boolean).join(" · ")}</p>
              <p className="text-sm text-muted-foreground">Shared with you by the artist for research. Read only; prices, locations and private notes are not included.</p>
            </header>
            <Input className="max-w-sm" autoComplete="off" placeholder="Search by title or series" aria-label="Search by title or series" value={q} onChange={(e) => set("q", e.target.value)} />
            {works.isLoading && <p className="text-sm text-muted-foreground">Loading works…</p>}
            {works.error && <p className="text-sm text-destructive">Could not load the works.</p>}
            {works.data?.length === 0 && <p className="text-sm text-muted-foreground">No works found.</p>}
            <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {works.data?.map((w) => {
                const url = researchImageUrl(w);
                const size = w.dimensions || [w.height, w.width, w.depth].filter((n) => n != null).join(" × ") + (w.height != null ? " cm" : "");
                return (
                  <li key={w.id} className="space-y-2">
                    <div className="aspect-square bg-muted rounded-sm overflow-hidden flex items-center justify-center">
                      {url ? <img src={url} alt={w.title} loading="lazy" className="w-full h-full object-contain" /> : <span className="text-xs text-muted-foreground">No picture</span>}
                    </div>
                    <p className="text-sm font-medium notranslate" translate="no">{w.title}{w.year ? `, ${w.year}` : ""}</p>
                    <p className="text-xs text-muted-foreground">{[w.artwork_type, w.medium, w.support].filter(Boolean).join(" · ")}</p>
                    <p className="text-xs text-muted-foreground">{[size, w.series, w.signed].filter(Boolean).join(" · ")}</p>
                    <p className="text-xs text-muted-foreground">{formatArtworkNumber(w.global_artwork_id)}</p>
                  </li>
                );
              })}
            </ul>
            <div className="flex justify-between">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => set("p", page > 1 ? String(page - 1) : "")}>Previous</Button>
              <Button variant="outline" size="sm" disabled={(works.data?.length ?? 0) < PAGE} onClick={() => set("p", String(page + 1))}>Next</Button>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default InstitutionArtistView;
