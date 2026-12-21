import { ArtistArtworkIdentityInbox } from "@/components/ArtworkIdentityMatch";
import { ResearchAccessRequests } from "@/components/research/ResearchAccessRequests";
import { SendWorksToArtistDialog } from "@/components/SendWorksToArtistDialog";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Plus, Shield, LayoutGrid, List, Pencil, Eye, Upload, Trash2, Filter, ShieldCheck, Loader2, Search, Copy, ArrowUp, Send } from "lucide-react";

import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { AddArtworkDialog, type ArtworkDuplicateData } from "@/components/AddArtworkDialog";
import { BulkImportDialog } from "@/components/BulkImportDialog";
import { ArtworkCard } from "@/components/ArtworkCard";
import { ArtworkListItem } from "@/components/ArtworkListItem";
import { AppLayout } from "@/components/AppLayout";
import { PendingVerificationInbox } from "@/components/PendingVerificationInbox";
import { OrphanClaimsCard } from "@/components/OrphanClaimsCard";
import LinkedInReminderBanner from "@/components/LinkedInReminderBanner";
import { ArtistFirstSteps } from "@/components/ArtistFirstSteps";
import { WebsiteReminder } from "@/components/WebsiteReminder";
import { ArtistArtworkExport } from "@/components/ArtistArtworkExport";
import { deleteSelectedArtworks } from "@/lib/bulkArtworkDelete";
import { sortArtworksByYearDesc } from "@/lib/artworkOrder";
import { readCollectorOrder, sortCollectorArtworks, type CollectorOrder } from "@/lib/collectorDisplay";
import { CollectorArtworkHeading } from "@/components/CollectorArtworkHeading";
import { startIdVerification } from "@/lib/startIdVerification";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { User } from "@supabase/supabase-js";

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
  created_at: string;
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
  status: string;
  verification_status: string | null;
  canonical_global_artwork_id?: number | null;
}

interface ArtworkWithImage {
  id: string;
  title: string;
  artist_name?: string | null;
  artist_nationality?: string | null;
  created_at?: string;
  artwork_type: string | null;
  medium: string | null;
  year: number | null;
  height: number | null;
  width: number | null;
  depth: number | null;
  imageUrl: string | null;
}

import { useUnitPreference } from "@/hooks/useUnitPreference";

function VerifyIdBanner({ onVerified }: { onVerified: () => void }) {
  const [starting, setStarting] = useState(false);
  const handleVerify = async () => {
    setStarting(true);
    try {
      await startIdVerification();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to start ID verification");
    } finally {
      setStarting(false);
    }
  };
  return (
    <div className="flex items-center gap-3 p-4 mb-8 rounded-sm border border-border bg-secondary">
      <Shield className="w-5 h-5 text-muted-foreground shrink-0" />
      <div className="flex-1">
        <p className="text-sm font-medium">Identity verification required</p>
        <p className="text-xs text-muted-foreground">
          Complete government-approved ID verification to add artworks to your database.
          Once verified, AI profile assistance also becomes available — it drafts your biography,
          chronology and representation from public sources for you to review.
        </p>
      </div>
      <Button size="sm" variant="outline" onClick={handleVerify} disabled={starting} className="gap-1.5">
        {starting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
        {starting ? "Starting…" : "Verify ID"}
      </Button>
    </div>
  );
}

const Dashboard = () => {
  const { formatDims } = useUnitPreference();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [galleryArtworks, setGalleryArtworks] = useState<ArtworkWithImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [duplicateData, setDuplicateData] = useState<ArtworkDuplicateData | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [editMode, setEditMode] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [globalArtistId, setGlobalArtistId] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [sendToArtistOpen, setSendToArtistOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteProgress, setDeleteProgress] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");
  const [verificationFilter, setVerificationFilter] = useState<string>("all");
  const [imageFilter, setImageFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [collectorOrder, setCollectorOrder] = useState<CollectorOrder>("year");
  useEffect(() => {
    setCollectorOrder(user ? readCollectorOrder(user.id) : "year");
  }, [user?.id]);
  const [activeRole, setActiveRole] = useState<"artist" | "collector" | "registrar">(
    ((["artist","collector"].includes(localStorage.getItem("activeRole") || "") ? localStorage.getItem("activeRole") : "artist") as "artist" | "collector" | "registrar")
  );
  const [idVerified, setIdVerified] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const scrollKey = `dashboardScroll:${activeRole}`;
  const restoredRef = useRef(false);
  const targetScrollRef = useRef<number | null>(null);
  const lastKnownScrollRef = useRef(0);

  // Disable browser's native scroll restoration so it doesn't fight our logic
  useEffect(() => {
    const prev = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = prev;
    };
  }, []);

  const getScrollY = () => {
    const elementScrollY = typeof document !== "undefined"
      ? Array.from(document.querySelectorAll<HTMLElement>("*")).reduce(
          (max, element) => Math.max(max, element.scrollTop || 0),
          0
        )
      : 0;
    const scrollValues = [
      window.scrollY || 0,
      document.documentElement.scrollTop || 0,
      document.body.scrollTop || 0,
      elementScrollY,
      lastKnownScrollRef.current || 0,
    ];
    return Math.max(...scrollValues);
  };

  const scrollPageToTop = () => {
    sessionStorage.removeItem(scrollKey);
    lastKnownScrollRef.current = 0;
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.documentElement.scrollTo?.({ top: 0, behavior: "smooth" });
    document.body.scrollTo?.({ top: 0, behavior: "smooth" });

    document.querySelectorAll<HTMLElement>("*").forEach((element) => {
      if (element.scrollTop > 0) {
        element.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  };

  // Save scroll position + toggle back-to-top button (only after restore completes)
  useEffect(() => {
    const onScroll = (event?: Event) => {
      const windowScrollY = Math.max(
        window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        document.body.scrollTop || 0
      );
      const target = event?.target as HTMLElement | Document | null;
      if (target && "scrollTop" in target) {
        lastKnownScrollRef.current = Math.max(windowScrollY, target.scrollTop || 0);
      } else if (target === document) {
        lastKnownScrollRef.current = windowScrollY;
      }
      const y = getScrollY();
      if (y <= 0) lastKnownScrollRef.current = 0;
      setShowBackToTop(y > 300);
      if (!restoredRef.current) return; // don't overwrite saved value before restoring
      sessionStorage.setItem(scrollKey, String(y));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    // Initial check in case page is already scrolled when component mounts
    onScroll();

    const interval = window.setInterval(onScroll, 400);

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.clearInterval(interval);
    };
  }, [scrollKey]);

  // Reset restore flag when role (and thus key) changes
  useEffect(() => {
    restoredRef.current = false;
    const saved = sessionStorage.getItem(scrollKey);
    targetScrollRef.current = saved ? parseInt(saved, 10) : null;
  }, [scrollKey]);

  // Restore scroll after artworks load — retry as images load and page grows
  useEffect(() => {
    if (loading) return;
    if (restoredRef.current) return;
    const target = targetScrollRef.current;
    if (target == null || target <= 0) {
      restoredRef.current = true;
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const start = Date.now();

    // Cancel restore attempts as soon as the user interacts, so we don't fight them
    const cancelOnUserAction = () => {
      cancelled = true;
      restoredRef.current = true;
      cleanup();
    };
    const cleanup = () => {
      window.removeEventListener("wheel", cancelOnUserAction);
      window.removeEventListener("touchstart", cancelOnUserAction);
      window.removeEventListener("keydown", cancelOnUserAction);
    };
    window.addEventListener("wheel", cancelOnUserAction, { passive: true, once: true });
    window.addEventListener("touchstart", cancelOnUserAction, { passive: true, once: true });
    window.addEventListener("keydown", cancelOnUserAction, { once: true });

    const tryRestore = () => {
      if (cancelled) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const goal = Math.min(target, Math.max(maxScroll, 0));
      window.scrollTo(0, goal);
      attempts++;
      const reached = Math.abs(window.scrollY - target) <= 4;
      const timedOut = Date.now() - start > 5000;
      if (!reached && !timedOut) {
        setTimeout(tryRestore, 60);
      } else {
        restoredRef.current = true;
        cleanup();
      }
    };
    requestAnimationFrame(tryRestore);
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [loading, artworks.length, scrollKey]);




  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) { navigate("/login"); return; }
      setUser(session.user);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { navigate("/login"); return; }
      setUser(session.user);
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  // Listen for role changes from sidebar
  useEffect(() => {
    const handleRoleChange = () => {
      const newRole = ((["artist","collector"].includes(localStorage.getItem("activeRole") || "") ? localStorage.getItem("activeRole") : "artist") as "artist" | "collector" | "registrar");
      setActiveRole(newRole);
    };
    window.addEventListener("role-changed", handleRoleChange);
    return () => window.removeEventListener("role-changed", handleRoleChange);
  }, []);

  useEffect(() => {
    if (!user) return;
    fetchArtworks();
    fetchProfile();
  }, [user, activeRole]);

  const fetchProfile = async () => {
    const { data } = await supabase
      .from("profiles")
      .select("global_artist_id, id_verified")
      .eq("user_id", user!.id)
      .single();
    if (data) {
      setGlobalArtistId(data.global_artist_id);
      setIdVerified(data.id_verified || false);
    }
  };

  const fetchArtworks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("artworks")
      .select("*")
      .eq("owner_id", user!.id)
      .eq("role_context", activeRole)
      .order("year", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .order("id");
    if (error) {
      toast.error("Failed to load artworks");
    } else {
      const orderedArtworks = sortArtworksByYearDesc((data || []) as Artwork[]);
      setArtworks(orderedArtworks);
      // Build gallery view data with images in the same permanent year order
      const withImages: ArtworkWithImage[] = await Promise.all(
        orderedArtworks.map(async (art) => {
          const { data: imgs } = await supabase
            .from("artwork_images")
            .select("storage_path")
            .eq("artwork_id", art.id)
            .order("display_order")
            .limit(1);
          let imageUrl: string | null = null;
          if (imgs && imgs.length > 0) {
            const { data: urlData } = supabase.storage
              .from("artwork-images")
              .getPublicUrl(imgs[0].storage_path);
            imageUrl = urlData.publicUrl;
          }
          return {
            id: art.id,
            title: art.title,
            artist_name: art.artist_name,
            artist_nationality: art.artist_nationality,
            created_at: art.created_at,
            artwork_type: art.artwork_type,
            medium: art.medium,
            year: art.year,
            height: art.height,
            width: art.width,
            depth: art.depth,
            imageUrl,
          };
        })
      );
      setGalleryArtworks(withImages);
    }
    setLoading(false);
  };

  const handleSelectChange = (id: string, checked: boolean) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (checked) next.add(id); else next.delete(id);
      return next;
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredArtworks.map(a => a.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleBulkDelete = async () => {
    if (!user || deleting || activeRole === "registrar" || selectedIds.size === 0) return;
    setDeleting(true);
    setDeleteProgress(0);
    const ids = Array.from(selectedIds);
    const { deletedIds, error } = await deleteSelectedArtworks(ids, user.id, activeRole, setDeleteProgress);
    const deleted = new Set(deletedIds);
    setArtworks(previous => previous.filter(artwork => !deleted.has(artwork.id)));
    setGalleryArtworks(previous => previous.filter(artwork => !deleted.has(artwork.id)));
    setSelectedIds(previous => new Set([...previous].filter(id => !deleted.has(id))));
    if (error) {
      toast.error(deletedIds.length > 0
        ? `Deleted ${deletedIds.length} of ${ids.length} artworks. The remaining works are still selected. ${error}`
        : `No artworks were deleted. ${error}`);
    } else {
      toast.success(`Deleted ${deletedIds.length} artwork${deletedIds.length !== 1 ? "s" : ""}`);
    }
    setDeleting(false);
    setDeleteConfirmOpen(false);
  };

  const createDuplicateData = (artwork: Artwork): ArtworkDuplicateData => ({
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

  if (!user) return null;

  // Derive unique locations for filter
  const uniqueLocations = [...new Set(artworks.map(a => a.artwork_location).filter(Boolean))] as string[];

  // Apply filters
  const searchLower = searchQuery.toLowerCase().trim();
  const matchesSearch = (a: Artwork) => {
    if (!searchLower) return true;
    return (a.title || "").toLowerCase().includes(searchLower)
      || (a.artist_name || "").toLowerCase().includes(searchLower)
      || (a.artist_nationality || "").toLowerCase().includes(searchLower)
      || (a.medium || "").toLowerCase().includes(searchLower)
      || (a.series || "").toLowerCase().includes(searchLower)
      || String(a.year || "").includes(searchLower);
  };

  const imagelessIds = new Set(galleryArtworks.filter(g => !g.imageUrl).map(g => g.id));

  const orderedArtworks = activeRole === "collector" ? sortCollectorArtworks(artworks, collectorOrder) : artworks;
  const orderedGalleryArtworks = activeRole === "collector" ? sortCollectorArtworks(galleryArtworks, collectorOrder) : galleryArtworks;
  const artistFirst = activeRole === "collector" && collectorOrder === "artist";
  const filteredArtworks = orderedArtworks.filter(a => {
    if (!matchesSearch(a)) return false;
    if (statusFilter !== "all" && (a.status || "available") !== statusFilter) return false;
    if (locationFilter !== "all") {
      if (locationFilter === "none" && a.artwork_location) return false;
      if (locationFilter !== "none" && a.artwork_location !== locationFilter) return false;
    }
    if (verificationFilter !== "all" && (a.verification_status || "pending") !== verificationFilter) return false;
    if (imageFilter === "none" && !imagelessIds.has(a.id)) return false;
    if (imageFilter === "has" && imagelessIds.has(a.id)) return false;
    return true;
  });

  const filteredGalleryArtworks = orderedGalleryArtworks.filter(a => {
    const full = artworks.find(aw => aw.id === a.id);
    if (!full) return true;
    if (!matchesSearch(full)) return false;
    if (statusFilter !== "all" && (full.status || "available") !== statusFilter) return false;
    if (locationFilter !== "all") {
      if (locationFilter === "none" && full.artwork_location) return false;
      if (locationFilter !== "none" && full.artwork_location !== locationFilter) return false;
    }
    if (imageFilter === "none" && a.imageUrl) return false;
    if (imageFilter === "has" && !a.imageUrl) return false;
    return true;
  });

  const viewToggle = (
    <ToggleGroup type="single" value={viewMode} onValueChange={(v) => v && setViewMode(v as "grid" | "list")} size="sm">
      <ToggleGroupItem value="grid" aria-label="Grid view">
        <LayoutGrid className="w-4 h-4" />
      </ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label="List view">
        <List className="w-4 h-4" />
      </ToggleGroupItem>
    </ToggleGroup>
  );

  const collectorOrderControl = activeRole === "collector" ? (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-xs text-muted-foreground">Order by</span>
      <Select value={collectorOrder} onValueChange={(value: CollectorOrder) => {
        setCollectorOrder(value);
        localStorage.setItem(`collectorOrder:${user.id}`, value);
      }}>
        <SelectTrigger aria-label="Collection order" className="w-[180px] h-9"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="artist">Artist name (A–Z)</SelectItem>
          <SelectItem value="title">Artwork title (A–Z)</SelectItem>
          <SelectItem value="year">Year (newest first)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ) : null;

  const backToTopButton = showBackToTop ? (
    <Button
      variant="outline"
      size="icon"
      onClick={scrollPageToTop}
      className="h-9 w-9"
      aria-label="Back to top"
      title="Back to top"
    >
      <ArrowUp className="h-4 w-4" />
    </Button>
  ) : null;

  const headerActions = editMode ? (
    <>
      {globalArtistId && (
        <span className="text-xs px-2 py-0.5 rounded-sm bg-foreground text-background font-mono tracking-wider">
          GAR-{String(globalArtistId).padStart(8, '0')}
        </span>
      )}
      {backToTopButton}
      {viewToggle}
      {activeRole === "artist" && user && <ArtistArtworkExport key={user.id} />}
      <Button variant="outline" onClick={() => setBulkImportOpen(true)} className="gap-2" size="sm">
        <Upload className="w-4 h-4" /> Import
      </Button>
      <Button onClick={() => setDialogOpen(true)} className="gap-2" size="sm">
        <Plus className="w-4 h-4" /> Add Artwork
      </Button>
      <Button variant="outline" size="sm" onClick={() => setEditMode(false)} className="gap-1.5">
        <Eye className="w-4 h-4" /> Done
      </Button>
    </>
  ) : (
    <>
      {backToTopButton}
      {viewToggle}
      {activeRole === "artist" && user && <ArtistArtworkExport key={user.id} />}
      <Button variant="outline" size="sm" onClick={() => setEditMode(true)} className="gap-1.5">
        <Pencil className="w-3.5 h-3.5" /> Edit
      </Button>
    </>
  );

  return (
    <AppLayout
      title={activeRole === "artist" ? "Catalogue Raisonné" : activeRole === "collector" ? "Collection" : "Managed Artworks"}
      headerActions={headerActions}
    >
      <div className="max-w-6xl mx-auto px-6 pt-6">
        <LinkedInReminderBanner />
      </div>
      {activeRole === "artist" && user && (
        <div className="max-w-6xl mx-auto px-6 pt-6">
          <ArtistArtworkIdentityInbox userId={user.id} />
          <ResearchAccessRequests hideWhenEmpty />
          <WebsiteReminder userId={user.id} />
          {!loading && (
            <ArtistFirstSteps userId={user.id} artworkCount={artworks.length} onAddArtwork={() => setDialogOpen(true)} />
          )}
          <PendingVerificationInbox
            userId={user.id}
            activeRole={activeRole}
            onVerified={fetchArtworks}
          />
          <OrphanClaimsCard
            userId={user.id}
            activeRole={activeRole}
            onClaimed={fetchArtworks}
          />
        </div>
      )}
      {editMode ? (
        <div className="max-w-6xl mx-auto px-6 py-8">
          {collectorOrderControl}
          {!idVerified && (
            <VerifyIdBanner onVerified={() => { setIdVerified(true); fetchProfile(); }} />
          )}

          <div className="mb-6 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by artist, title, series, medium, or year…"
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-4 flex-wrap">
            <p className="text-sm text-muted-foreground">
              {filteredArtworks.length} artwork{filteredArtworks.length !== 1 ? "s" : ""}
              {(statusFilter !== "all" || locationFilter !== "all" || imageFilter !== "all" || searchQuery) && ` (filtered from ${artworks.length})`}
            </p>
            <div className="flex items-center gap-2 ml-auto flex-wrap">
              <Filter className="w-3.5 h-3.5 text-muted-foreground" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-8 w-[120px] text-xs">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All status</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                </SelectContent>
              </Select>
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="h-8 w-[160px] text-xs">
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All locations</SelectItem>
                  <SelectItem value="none">No location</SelectItem>
                  {uniqueLocations.map(loc => (
                    <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {activeRole === "artist" && (
                <Select value={verificationFilter} onValueChange={setVerificationFilter}>
                  <SelectTrigger className="h-8 w-[150px] text-xs">
                    <SelectValue placeholder="Verification" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All verification</SelectItem>
                    <SelectItem value="verified">Artist verified</SelectItem>
                    <SelectItem value="pending">Pending review</SelectItem>
                    <SelectItem value="declined">Declined</SelectItem>
                  </SelectContent>
                </Select>
              )}
              <Select value={imageFilter} onValueChange={setImageFilter}>
                <SelectTrigger className="h-8 w-[150px] text-xs">
                  <SelectValue placeholder="Images" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All artworks</SelectItem>
                  <SelectItem value="none">Missing image</SelectItem>
                  <SelectItem value="has">Has image</SelectItem>
                </SelectContent>
              </Select>
            </div>
            </div>
          </div>

          {loading ? (
            viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="aspect-[3/4] bg-secondary animate-pulse rounded-sm" />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 bg-secondary animate-pulse rounded-sm" />
                ))}
              </div>
            )
          ) : artworks.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground mb-4">No artworks yet</p>
              <Button variant="outline" onClick={() => setDialogOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" /> Add your first artwork
              </Button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArtworks.map((artwork) => (
                <ArtworkCard key={artwork.id} artwork={artwork} artistFirst={artistFirst} showEdit={activeRole === "collector"} onDuplicate={(data) => { setDuplicateData(data); setDialogOpen(true); }} />
              ))}
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-3 mb-2 px-3 py-2 sticky top-0 z-10 bg-background border-b border-border">
                <Checkbox
                  disabled={deleting}
                  checked={selectedIds.size === filteredArtworks.length && filteredArtworks.length > 0}
                  onCheckedChange={(checked) => handleSelectAll(!!checked)}
                />
                <span className="text-xs text-muted-foreground">
                  {selectedIds.size > 0 ? `${selectedIds.size} selected` : "Select all"}
                </span>
                {selectedIds.size > 0 && (
                  <div className="ml-auto flex flex-wrap justify-end gap-2">
                    {activeRole === "collector" && (
                      <Button variant="outline" size="sm" className="gap-1.5" disabled={deleting} onClick={() => setSendToArtistOpen(true)}>
                        <Send className="w-3.5 h-3.5" /> Send to artist ({selectedIds.size})
                      </Button>
                    )}
                    <Button
                      variant="destructive"
                      size="sm"
                      className="gap-1.5"
                      disabled={deleting}
                      onClick={() => setDeleteConfirmOpen(true)}
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete ({selectedIds.size})
                    </Button>
                  </div>
                )}
                {user && activeRole === "collector" && (
                  <SendWorksToArtistDialog
                    open={sendToArtistOpen}
                    onOpenChange={setSendToArtistOpen}
                    userId={user.id}
                    works={artworks.filter(a => selectedIds.has(a.id))}
                  />
                )}
              </div>
              <div className="space-y-1">
                {filteredArtworks.map((artwork) => (
                  <ArtworkListItem
                    key={artwork.id}
                    artwork={artwork}
                    artistFirst={artistFirst}
                    selectable
                    selected={selectedIds.has(artwork.id)}
                    onSelectChange={handleSelectChange}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Gallery presentation view */
        <div className="max-w-5xl mx-auto px-6 py-10">
          {collectorOrderControl}
          <div className="mb-6 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by artist, title, series, medium, or year…"
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <p className="text-sm text-muted-foreground">
                {filteredGalleryArtworks.length} artwork{filteredGalleryArtworks.length !== 1 ? "s" : ""}
                {(statusFilter !== "all" || locationFilter !== "all" || imageFilter !== "all" || searchQuery) && ` (filtered from ${galleryArtworks.length})`}
              </p>
              <div className="flex items-center gap-2 ml-auto flex-wrap">
                <Filter className="w-3.5 h-3.5 text-muted-foreground" />
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-8 w-[120px] text-xs">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All status</SelectItem>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="sold">Sold</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={locationFilter} onValueChange={setLocationFilter}>
                  <SelectTrigger className="h-8 w-[160px] text-xs">
                    <SelectValue placeholder="Location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All locations</SelectItem>
                    <SelectItem value="none">No location</SelectItem>
                    {uniqueLocations.map(loc => (
                      <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={imageFilter} onValueChange={setImageFilter}>
                  <SelectTrigger className="h-8 w-[150px] text-xs">
                    <SelectValue placeholder="Images" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All artworks</SelectItem>
                    <SelectItem value="none">Missing image</SelectItem>
                    <SelectItem value="has">Has image</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="aspect-[3/4] bg-secondary animate-pulse rounded-sm" />
              ))}
            </div>
          ) : filteredGalleryArtworks.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">No artworks yet.</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={() => setEditMode(true)}>
                Add artworks
              </Button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredGalleryArtworks.map((art) => {
                const fullArtwork = artworks.find((aw) => aw.id === art.id);
                return (
                  <div
                    key={art.id}
                    className="group cursor-pointer"
                    onClick={() => navigate(`/artwork/${art.id}/view`)}
                  >
                    <div className="aspect-[3/4] bg-secondary rounded-sm overflow-hidden mb-3 relative">
                      {art.imageUrl ? (
                        <img
                          src={art.imageUrl}
                          alt={art.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                          No image
                        </div>
                      )}
                      {fullArtwork && (
                        <Button
                          variant="default"
                          size="icon"
                          className="absolute top-2 right-2 z-20 h-9 w-9 border border-background/90 bg-foreground text-background shadow-md hover:bg-foreground/90"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (activeRole === "collector") { navigate(`/artwork/${fullArtwork.id}`); return; }
                            setDuplicateData(createDuplicateData(fullArtwork));
                            setDialogOpen(true);
                          }}
                          aria-label={activeRole === "collector" ? "Edit artwork" : "Duplicate artwork"}
                          title={activeRole === "collector" ? "Edit artwork" : "Duplicate artwork"}
                        >
                          {activeRole === "collector" ? <Pencil className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        </Button>
                      )}
                    </div>
                    <CollectorArtworkHeading title={art.title} artistName={activeRole === "collector" ? art.artist_name : null} nationality={activeRole === "collector" ? art.artist_nationality : null} artistFirst={artistFirst} />
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                      {art.year && <span>{art.year}</span>}
                      {art.year && art.medium && <span>·</span>}
                      {art.medium && <span className="truncate">{art.medium}</span>}
                    </div>
                    {(() => {
                      const dims = formatDims(art.height, art.width, art.depth);
                      return dims ? (
                        <p className="text-xs text-muted-foreground mt-0.5">{dims}</p>
                      ) : null;
                    })()}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-1">
              {filteredArtworks.map((artwork) => (
                <ArtworkListItem key={artwork.id} artwork={artwork} artistFirst={artistFirst} />
              ))}
            </div>
          )}
        </div>
      )}

      <AddArtworkDialog
        open={dialogOpen}
        onOpenChange={(open) => { setDialogOpen(open); if (!open) setDuplicateData(null); }}
        onSuccess={fetchArtworks}
        userRole={activeRole}
        initialData={duplicateData}
      />

      <BulkImportDialog
        open={bulkImportOpen}
        onOpenChange={setBulkImportOpen}
        onSuccess={fetchArtworks}
        userRole={activeRole}
      />

      <AlertDialog open={deleteConfirmOpen} onOpenChange={(open) => { if (!deleting) setDeleteConfirmOpen(open); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selectedIds.size} artwork{selectedIds.size !== 1 ? "s" : ""}?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All associated images and documents will also be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={(event) => { event.preventDefault(); void handleBulkDelete(); }} disabled={deleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleting ? `Deleting… ${deleteProgress}/${selectedIds.size}` : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {showBackToTop &&
        typeof document !== "undefined" &&
        createPortal(
          <Button
            variant="default"
            size="icon"
            onClick={scrollPageToTop}
            className="fixed bottom-6 right-6 z-[9999] h-12 w-12 rounded-full shadow-xl border border-background bg-foreground text-background hover:bg-foreground/90 md:bottom-8 md:right-8"
            aria-label="Back to top"
            title="Back to top"
          >
            <ArrowUp className="h-5 w-5" />
          </Button>,
          document.body
        )}
    </AppLayout>
  );
};


export default Dashboard;
