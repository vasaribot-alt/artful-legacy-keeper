import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Copy, Expand, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ArtworkDuplicateData } from "@/components/AddArtworkDialog";
import { VerificationBadge } from "@/components/VerificationBadge";
import { ImageLightbox } from "@/components/ImageLightbox";
import { CollectorArtworkHeading } from "@/components/CollectorArtworkHeading";

interface Artwork {
  id: string;
  title: string;
  artist_name?: string | null;
  artist_nationality?: string | null;
  artwork_type: string | null;
  medium: string | null;
  year: number | null;
  dimensions: string | null;
  description: string | null;
  image_url: string | null;
  support: string | null;
  height: number | null;
  width: number | null;
  depth: number | null;
  series: string | null;
  is_unique: boolean;
  price: number | null;
  currency: string | null;
  artwork_location: string | null;
  sub_category: string | null;
  status?: string;
  buyer_name?: string | null;
  verification_status?: string | null;
}

import { useUnitPreference } from "@/hooks/useUnitPreference";

import { useNavigate } from "react-router-dom";

export const ArtworkCard = ({ artwork, onDuplicate, artistFirst = false, showEdit = false }: { artwork: Artwork; showEdit?: boolean; onDuplicate?: (data: ArtworkDuplicateData) => void; artistFirst?: boolean }) => {
  const navigate = useNavigate();
  const { formatDims } = useUnitPreference();
  const dims = formatDims(artwork.height, artwork.width, artwork.depth) || artwork.dimensions;
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [allImageUrls, setAllImageUrls] = useState<string[]>([]);
  const [imageCount, setImageCount] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchFirstImage = async () => {
      const { data } = await supabase
        .from("artwork_images")
        .select("storage_path")
        .eq("artwork_id", artwork.id)
        .order("display_order")
        .limit(5);

      if (data && data.length > 0) {
        setImageCount(data.length);
        const urls = data.map(
          (row) => supabase.storage.from("artwork-images").getPublicUrl(row.storage_path).data.publicUrl
        );
        setAllImageUrls(urls);
        if (urls[0]) setThumbnailUrl(urls[0]);
      }
    };
    fetchFirstImage();
  }, [artwork.id]);

  const displayUrl = thumbnailUrl || artwork.image_url;

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onDuplicate) return;
    onDuplicate({
      title: artwork.title + " (copy)",
      artworkType: artwork.artwork_type || "",
      medium: artwork.medium || "",
      year: artwork.year ? String(artwork.year) : "",
      description: artwork.description || "",
      isUnique: artwork.is_unique,
      series: artwork.series || "",
      subCategory: artwork.sub_category || "",
      support: artwork.support || "",
      height: artwork.height ? String(artwork.height) : "",
      width: artwork.width ? String(artwork.width) : "",
      depth: artwork.depth ? String(artwork.depth) : "",
      price: artwork.price ? String(artwork.price) : "",
      currency: artwork.currency || "EUR",
      artworkLocation: artwork.artwork_location || "",
    });
  };

  return (
    <div className="group cursor-pointer" onClick={() => navigate(`/artwork/${artwork.id}`)}>
      <div className="aspect-[3/4] bg-secondary rounded-sm overflow-hidden mb-3 relative">
        {displayUrl ? (
          <img
            src={displayUrl}
            alt={artwork.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
            No image
          </div>
        )}
        {displayUrl && (
          <button
            type="button"
            aria-label="View full image"
            title="View full image"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex(0);
            }}
            className="absolute top-2 left-2 z-20 p-1.5 rounded-sm bg-background/85 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Expand className="w-3.5 h-3.5" />
          </button>
        )}
        {imageCount > 1 && (
          <span className="absolute bottom-2 right-2 bg-background/80 text-foreground text-[10px] px-1.5 py-0.5 rounded-sm font-mono">
            +{imageCount - 1}
          </span>
        )}
        {showEdit && (
          <Button
            variant="default"
            size="icon"
            className="absolute top-2 right-2 z-20 h-9 w-9 border border-background/90 bg-foreground text-background shadow-md hover:bg-foreground/90"
            onClick={(e) => { e.stopPropagation(); navigate(`/artwork/${artwork.id}`); }}
            aria-label="Edit artwork"
            title="Edit artwork"
          >
            <Pencil className="h-4 w-4" />
          </Button>
        )}
        {!showEdit && onDuplicate && (
          <Button
            variant="default"
            size="icon"
            className="absolute top-2 right-2 z-20 h-9 w-9 border border-background/90 bg-foreground text-background shadow-md hover:bg-foreground/90"
            onClick={handleDuplicate}
            aria-label="Duplicate artwork"
            title="Duplicate artwork"
          >
            <Copy className="h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="flex items-start gap-2">
        <CollectorArtworkHeading title={artwork.title} artistName={artwork.artist_name} nationality={artwork.artist_nationality} artistFirst={artistFirst} />
        <VerificationBadge status={artwork.verification_status} className="shrink-0 mt-0.5" />
      </div>
      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground flex-wrap">
        {artwork.artwork_type && (
          <span>{artwork.artwork_type}{artwork.artwork_type === "Sculpture" && artwork.sub_category ? ` — ${artwork.sub_category}` : ""}</span>
        )}
        {artwork.artwork_type && artwork.year && <span>·</span>}
        {artwork.year && <span>{artwork.year}</span>}
        {artwork.year && artwork.medium && <span>·</span>}
        {artwork.medium && <span>{artwork.medium}</span>}
        {!artwork.is_unique && (
          <>
            <span>·</span>
            <span className="text-foreground/60 uppercase tracking-wider text-[10px]">Edition</span>
          </>
        )}
      </div>
      {dims && <p className="text-xs text-muted-foreground mt-0.5">{dims}</p>}
      {artwork.series && (
        <p className="text-xs text-muted-foreground mt-0.5 italic">{artwork.series}</p>
      )}
      {artwork.artwork_location && (
        <p className="text-xs text-muted-foreground mt-0.5">📍 {artwork.artwork_location}</p>
      )}
      {artwork.status === "sold" && (
        <span className="inline-block mt-1 text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-secondary text-muted-foreground font-medium">
          Sold — {artwork.buyer_name || "Unknown buyer"}
        </span>
      )}
      {lightboxIndex !== null && (
        <ImageLightbox
          images={allImageUrls.length > 0 ? allImageUrls : displayUrl ? [displayUrl] : []}
          index={lightboxIndex}
          caption={[artwork.title, artwork.year].filter(Boolean).join(", ")}
          onIndexChange={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  );
};
