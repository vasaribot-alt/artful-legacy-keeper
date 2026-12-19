ALTER TABLE public.artworks ADD COLUMN artist_artwork_id uuid REFERENCES public.artworks(id), ADD COLUMN canonical_global_artwork_id integer;
CREATE INDEX artworks_artist_artwork_idx ON public.artworks(artist_artwork_id);
CREATE TABLE public.artwork_identity_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 collector_artwork_id uuid NOT NULL UNIQUE REFERENCES public.artworks(id) ON DELETE CASCADE,
 artist_artwork_id uuid NOT NULL REFERENCES public.artworks(id),
 collector_id uuid NOT NULL, artist_id uuid NOT NULL,
 collector_details jsonb NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 created_at timestamptz NOT NULL DEFAULT now(), decided_at timestamptz
);
GRANT SELECT ON public.artwork_identity_requests TO authenticated;
GRANT ALL ON public.artwork_identity_requests TO service_role;
ALTER TABLE public.artwork_identity_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants read identity requests" ON public.artwork_identity_requests FOR SELECT TO authenticated USING (collector_id=(select auth.uid()) OR artist_id=(select auth.uid()));
CREATE INDEX artwork_identity_artist_idx ON public.artwork_identity_requests(artist_id,created_at DESC);
CREATE INDEX artwork_identity_collector_idx ON public.artwork_identity_requests(collector_id,created_at DESC);
CREATE INDEX artwork_identity_target_idx ON public.artwork_identity_requests(artist_artwork_id);
CREATE FUNCTION public.propose_artwork_identity(_collector_artwork_id uuid, _artist_number integer) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.artworks; a public.artworks;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in to propose a match'; END IF;
 SELECT * INTO c FROM public.artworks WHERE id=_collector_artwork_id FOR UPDATE;
 IF c.id IS NULL OR c.owner_id<>auth.uid() OR c.role_context<>'collector' OR NOT public.has_role(auth.uid(),'collector') THEN RAISE EXCEPTION 'Only the collector may propose a match for their own collection'; END IF;
 IF c.artist_artwork_id IS NOT NULL THEN RAISE EXCEPTION 'This record already has an approved match'; END IF;
 SELECT * INTO a FROM public.artworks WHERE global_artwork_id=_artist_number AND role_context='artist';
 IF a.id IS NULL OR a.owner_id=auth.uid() OR NOT public.has_role(a.owner_id,'artist') THEN RAISE EXCEPTION 'Enter a valid number from another artist’s catalogue'; END IF;
 INSERT INTO public.artwork_identity_requests(collector_artwork_id,artist_artwork_id,collector_id,artist_id,collector_details)
 VALUES(c.id,a.id,c.owner_id,a.owner_id,jsonb_build_object('title',c.title,'year',c.year,'medium',c.medium,'support',c.support,'number',c.global_artwork_id))
 ON CONFLICT(collector_artwork_id) DO UPDATE SET artist_artwork_id=EXCLUDED.artist_artwork_id,artist_id=EXCLUDED.artist_id,collector_details=EXCLUDED.collector_details,status='pending',created_at=now(),decided_at=NULL
 WHERE artwork_identity_requests.status='rejected';
 IF NOT FOUND THEN RAISE EXCEPTION 'A request is already awaiting the artist'; END IF;
END $$;
CREATE FUNCTION public.decide_artwork_identity(_request_id uuid, _approve boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.artwork_identity_requests; a public.artworks; c public.artworks;
BEGIN
 IF auth.uid() IS NULL OR _approve IS NULL THEN RAISE EXCEPTION 'Sign in to review a match'; END IF;
 SELECT * INTO r FROM public.artwork_identity_requests WHERE id=_request_id FOR UPDATE;
 IF r.id IS NULL OR r.artist_id<>auth.uid() OR NOT public.has_role(auth.uid(),'artist') THEN RAISE EXCEPTION 'Only the artist may decide this match'; END IF;
 IF r.status<>'pending' THEN RAISE EXCEPTION 'This request has already been decided'; END IF;
 SELECT * INTO a FROM public.artworks WHERE id=r.artist_artwork_id FOR UPDATE;
 SELECT * INTO c FROM public.artworks WHERE id=r.collector_artwork_id FOR UPDATE;
 IF a.owner_id<>auth.uid() OR a.role_context<>'artist' OR c.owner_id<>r.collector_id OR c.role_context<>'collector' THEN RAISE EXCEPTION 'The artwork records have changed; submit a new request'; END IF;
 UPDATE public.artwork_identity_requests SET status=CASE WHEN _approve THEN 'approved' ELSE 'rejected' END,decided_at=now() WHERE id=r.id;
 IF _approve THEN UPDATE public.artworks SET artist_artwork_id=a.id,canonical_global_artwork_id=a.global_artwork_id WHERE id=c.id; END IF;
END $$;
CREATE FUNCTION public.guard_artwork_identity() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF TG_OP='UPDATE' AND NEW.global_artwork_id IS DISTINCT FROM OLD.global_artwork_id THEN RAISE EXCEPTION 'Original artwork record numbers cannot change'; END IF;
 IF TG_OP='UPDATE' AND OLD.artist_artwork_id IS NOT NULL AND (NEW.artist_artwork_id IS DISTINCT FROM OLD.artist_artwork_id OR NEW.canonical_global_artwork_id IS DISTINCT FROM OLD.canonical_global_artwork_id OR NEW.owner_id IS DISTINCT FROM OLD.owner_id OR NEW.role_context IS DISTINCT FROM OLD.role_context) THEN RAISE EXCEPTION 'Approved artwork identity cannot be changed'; END IF;
 IF NEW.artist_artwork_id IS NOT NULL OR NEW.canonical_global_artwork_id IS NOT NULL THEN
  IF NEW.role_context<>'collector' OR NOT EXISTS(SELECT 1 FROM public.artwork_identity_requests r JOIN public.artworks a ON a.id=r.artist_artwork_id WHERE r.collector_artwork_id=NEW.id AND r.collector_id=NEW.owner_id AND r.status='approved' AND r.artist_artwork_id=NEW.artist_artwork_id AND a.role_context='artist' AND a.owner_id=r.artist_id AND a.global_artwork_id=NEW.canonical_global_artwork_id) THEN RAISE EXCEPTION 'The artist must approve this artwork identity'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_artwork_identity BEFORE INSERT OR UPDATE ON public.artworks FOR EACH ROW EXECUTE FUNCTION public.guard_artwork_identity();
REVOKE ALL ON FUNCTION public.propose_artwork_identity(uuid,integer), public.decide_artwork_identity(uuid,boolean),public.guard_artwork_identity() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.propose_artwork_identity(uuid,integer), public.decide_artwork_identity(uuid,boolean) TO authenticated;
COMMENT ON COLUMN public.artworks.global_artwork_id IS 'Immutable record number; use canonical_global_artwork_id when artist-approved identity exists.';
COMMENT ON COLUMN public.artworks.canonical_global_artwork_id IS 'Artist-approved shared GAWID; original record number retained for traceability.';