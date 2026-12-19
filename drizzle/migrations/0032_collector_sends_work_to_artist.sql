ALTER TABLE public.artwork_identity_requests ALTER COLUMN artist_artwork_id DROP NOT NULL;

CREATE FUNCTION public.find_identity_artists(_collector_artwork_id uuid) RETURNS TABLE(user_id uuid, full_name text, global_artist_id integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT DISTINCT p.user_id, p.full_name, p.global_artist_id
 FROM public.artworks c JOIN public.profiles p ON lower(btrim(p.full_name))=lower(btrim(c.artist_name))
 WHERE c.id=_collector_artwork_id AND c.owner_id=auth.uid() AND c.role_context='collector'
  AND btrim(coalesce(c.artist_name,''))<>'' AND p.user_id<>auth.uid() AND public.has_role(p.user_id,'artist')
 ORDER BY p.global_artist_id LIMIT 20
$$;

CREATE FUNCTION public.request_artist_verification(_collector_artwork_id uuid, _artist_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.artworks; img_path text; img_web text; sender text;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in to send a work to the artist'; END IF;
 SELECT * INTO c FROM public.artworks WHERE id=_collector_artwork_id FOR UPDATE;
 IF c.id IS NULL OR c.owner_id<>auth.uid() OR c.role_context<>'collector' OR NOT public.has_role(auth.uid(),'collector') THEN RAISE EXCEPTION 'Only the collector may send a work from their own collection'; END IF;
 IF c.artist_artwork_id IS NOT NULL THEN RAISE EXCEPTION 'The artist has already verified this work'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.find_identity_artists(_collector_artwork_id) f WHERE f.user_id=_artist_id) THEN RAISE EXCEPTION 'No registered artist matches the artist name on this record'; END IF;
 IF NOT c.protected_display THEN
  SELECT i.storage_path, i.web_storage_path INTO img_path, img_web FROM public.artwork_images i WHERE i.artwork_id=c.id ORDER BY i.display_order, i.created_at LIMIT 1;
 END IF;
 SELECT p.full_name INTO sender FROM public.profiles p WHERE p.user_id=auth.uid() LIMIT 1;
 INSERT INTO public.artwork_identity_requests(collector_artwork_id,artist_artwork_id,collector_id,artist_id,collector_details)
 VALUES(c.id,NULL,c.owner_id,_artist_id,jsonb_build_object('title',c.title,'year',c.year,'medium',c.medium,'support',c.support,'number',c.global_artwork_id,
  'width',c.width,'height',c.height,'depth',c.depth,'collector_name',sender,'image_path',img_path,'image_web_path',img_web))
 ON CONFLICT(collector_artwork_id) DO UPDATE SET artist_artwork_id=NULL,artist_id=EXCLUDED.artist_id,collector_details=EXCLUDED.collector_details,status='pending',created_at=now(),decided_at=NULL
 WHERE artwork_identity_requests.status='rejected';
 IF NOT FOUND THEN RAISE EXCEPTION 'This work is already awaiting the artist'; END IF;
END $$;

CREATE FUNCTION public.verify_collector_artwork(_request_id uuid, _artist_artwork_id uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.artwork_identity_requests; a public.artworks; c public.artworks; d jsonb;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in to verify a work'; END IF;
 SELECT * INTO r FROM public.artwork_identity_requests WHERE id=_request_id FOR UPDATE;
 IF r.id IS NULL OR r.artist_id<>auth.uid() OR NOT public.has_role(auth.uid(),'artist') THEN RAISE EXCEPTION 'Only the artist may verify this work'; END IF;
 IF r.status<>'pending' THEN RAISE EXCEPTION 'This request has already been decided'; END IF;
 SELECT * INTO c FROM public.artworks WHERE id=r.collector_artwork_id FOR UPDATE;
 IF c.id IS NULL OR c.owner_id<>r.collector_id OR c.role_context<>'collector' THEN RAISE EXCEPTION 'The collector record has changed; ask the collector to send it again'; END IF;
 IF _artist_artwork_id IS NULL THEN
  d := r.collector_details;
  INSERT INTO public.artworks(owner_id,created_by,role_context,title,year,medium,support,width,height,depth)
  VALUES(auth.uid(),auth.uid(),'artist',coalesce(nullif(btrim(d->>'title'),''),'Untitled'),(d->>'year')::integer,d->>'medium',d->>'support',(d->>'width')::numeric,(d->>'height')::numeric,(d->>'depth')::numeric)
  RETURNING * INTO a;
 ELSE
  SELECT * INTO a FROM public.artworks WHERE id=_artist_artwork_id FOR UPDATE;
  IF a.id IS NULL OR a.owner_id<>auth.uid() OR a.role_context<>'artist' THEN RAISE EXCEPTION 'Choose a work from your own catalogue'; END IF;
 END IF;
 UPDATE public.artwork_identity_requests SET artist_artwork_id=a.id,status='approved',decided_at=now() WHERE id=r.id;
 UPDATE public.artworks SET artist_artwork_id=a.id,canonical_global_artwork_id=a.global_artwork_id WHERE id=c.id;
 RETURN a.id;
END $$;

CREATE OR REPLACE FUNCTION public.decide_artwork_identity(_request_id uuid, _approve boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.artwork_identity_requests; a public.artworks; c public.artworks;
BEGIN
 IF auth.uid() IS NULL OR _approve IS NULL THEN RAISE EXCEPTION 'Sign in to review a match'; END IF;
 SELECT * INTO r FROM public.artwork_identity_requests WHERE id=_request_id FOR UPDATE;
 IF r.id IS NULL OR r.artist_id<>auth.uid() OR NOT public.has_role(auth.uid(),'artist') THEN RAISE EXCEPTION 'Only the artist may decide this match'; END IF;
 IF r.status<>'pending' THEN RAISE EXCEPTION 'This request has already been decided'; END IF;
 IF NOT _approve THEN
  UPDATE public.artwork_identity_requests SET status='rejected',decided_at=now() WHERE id=r.id;
  RETURN;
 END IF;
 IF r.artist_artwork_id IS NULL THEN RAISE EXCEPTION 'Choose the work in your catalogue first'; END IF;
 SELECT * INTO a FROM public.artworks WHERE id=r.artist_artwork_id FOR UPDATE;
 SELECT * INTO c FROM public.artworks WHERE id=r.collector_artwork_id FOR UPDATE;
 IF a.id IS NULL OR c.id IS NULL OR a.owner_id<>auth.uid() OR a.role_context<>'artist' OR c.owner_id<>r.collector_id OR c.role_context<>'collector' THEN RAISE EXCEPTION 'The artwork records have changed; submit a new request'; END IF;
 UPDATE public.artwork_identity_requests SET status='approved',decided_at=now() WHERE id=r.id;
 UPDATE public.artworks SET artist_artwork_id=a.id,canonical_global_artwork_id=a.global_artwork_id WHERE id=c.id;
END $$;

REVOKE ALL ON FUNCTION public.find_identity_artists(uuid), public.request_artist_verification(uuid,uuid), public.verify_collector_artwork(uuid,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.find_identity_artists(uuid), public.request_artist_verification(uuid,uuid), public.verify_collector_artwork(uuid,uuid) TO authenticated;

DO $$
DECLARE artist uuid; collector uuid; aname text; cid uuid := gen_random_uuid(); cid2 uuid := gen_random_uuid(); rid uuid; newid uuid; cnum integer; denied boolean;
BEGIN
 SELECT ur.user_id, p.full_name INTO artist, aname FROM public.user_roles ur JOIN public.profiles p ON p.user_id=ur.user_id WHERE ur.role='artist' AND btrim(coalesce(p.full_name,''))<>'' LIMIT 1;
 SELECT user_id INTO collector FROM public.user_roles WHERE role='collector' AND user_id<>artist LIMIT 1;
 IF artist IS NULL OR collector IS NULL THEN RETURN; END IF;
 BEGIN
  PERFORM set_config('request.jwt.claim.sub',collector::text,true);
  INSERT INTO public.artworks(id,owner_id,role_context,title,artist_name,year) VALUES(cid,collector,'collector','Temporary verification test',aname,2019) RETURNING global_artwork_id INTO cnum;
  INSERT INTO public.artworks(id,owner_id,role_context,title,artist_name) VALUES(cid2,collector,'collector','Temporary verification test 2','No Such Artist zzqx');
  denied:=false;
  BEGIN PERFORM public.request_artist_verification(cid2,artist); EXCEPTION WHEN raise_exception THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'TEST FAILED: sent to an artist whose name does not match'; END IF;
  PERFORM public.request_artist_verification(cid,artist);
  SELECT id INTO rid FROM public.artwork_identity_requests WHERE collector_artwork_id=cid;
  denied:=false;
  BEGIN PERFORM public.verify_collector_artwork(rid,NULL); EXCEPTION WHEN raise_exception THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'TEST FAILED: collector verified own work'; END IF;
  PERFORM set_config('request.jwt.claim.sub',artist::text,true);
  denied:=false;
  BEGIN PERFORM public.decide_artwork_identity(rid,true); EXCEPTION WHEN raise_exception THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'TEST FAILED: approved without a catalogue work'; END IF;
  denied:=false;
  BEGIN PERFORM public.verify_collector_artwork(rid,cid2); EXCEPTION WHEN raise_exception THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'TEST FAILED: verified against a work outside the artist catalogue'; END IF;
  newid := public.verify_collector_artwork(rid,NULL);
  IF NOT EXISTS(SELECT 1 FROM public.artworks a JOIN public.artworks c ON c.artist_artwork_id=a.id WHERE a.id=newid AND a.owner_id=artist AND a.role_context='artist' AND a.year=2019 AND c.id=cid AND c.global_artwork_id=cnum AND c.canonical_global_artwork_id=a.global_artwork_id) THEN RAISE EXCEPTION 'TEST FAILED: new catalogue record not linked'; END IF;
  RAISE EXCEPTION USING ERRCODE='PZ001',MESSAGE='roll back fixtures';
 EXCEPTION WHEN SQLSTATE 'PZ001' THEN NULL;
 END;
END $$;