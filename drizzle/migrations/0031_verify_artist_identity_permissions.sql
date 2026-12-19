CREATE FUNCTION public.guard_linked_artist_record() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF (NEW.owner_id IS DISTINCT FROM OLD.owner_id OR NEW.role_context IS DISTINCT FROM OLD.role_context) AND EXISTS(SELECT 1 FROM public.artworks c WHERE c.artist_artwork_id=OLD.id) THEN RAISE EXCEPTION 'Linked artist catalogue ownership cannot change'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_linked_artist_record() FROM PUBLIC,anon;
CREATE TRIGGER guard_linked_artist_record BEFORE UPDATE ON public.artworks FOR EACH ROW EXECUTE FUNCTION public.guard_linked_artist_record();
DO $$
DECLARE artist uuid; collector uuid; other uuid := gen_random_uuid(); aid uuid := gen_random_uuid(); cid uuid := gen_random_uuid(); rid uuid; anum integer; cnum integer; denied boolean;
BEGIN
 SELECT user_id INTO artist FROM public.user_roles WHERE role='artist' LIMIT 1;
 SELECT user_id INTO collector FROM public.user_roles WHERE role='collector' AND user_id<>artist LIMIT 1;
 IF artist IS NULL OR collector IS NULL THEN RAISE EXCEPTION 'Identity permission tests need artist and collector accounts'; END IF;
 BEGIN
  PERFORM set_config('request.jwt.claim.sub',collector::text,true);
  INSERT INTO public.artworks(id,owner_id,role_context,title) VALUES(aid,artist,'artist','Temporary identity test artist work') RETURNING global_artwork_id INTO anum;
  INSERT INTO public.artworks(id,owner_id,role_context,title) VALUES(cid,collector,'collector','Temporary identity test collector work') RETURNING global_artwork_id INTO cnum;
  denied:=false;
  BEGIN UPDATE public.artworks SET canonical_global_artwork_id=anum,artist_artwork_id=aid WHERE id=cid; EXCEPTION WHEN raise_exception THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'TEST FAILED: collector forged shared number'; END IF;
  PERFORM public.propose_artwork_identity(cid,anum);
  SELECT id INTO rid FROM public.artwork_identity_requests WHERE collector_artwork_id=cid;
  IF NOT EXISTS(SELECT 1 FROM public.artworks WHERE id=cid AND global_artwork_id=cnum AND canonical_global_artwork_id IS NULL) THEN RAISE EXCEPTION 'TEST FAILED: pending request changed number'; END IF;
  denied:=false;
  BEGIN PERFORM public.decide_artwork_identity(rid,true); EXCEPTION WHEN raise_exception THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'TEST FAILED: collector approved own match'; END IF;
  PERFORM set_config('request.jwt.claim.sub',other::text,true);
  denied:=false;
  BEGIN PERFORM public.decide_artwork_identity(rid,true); EXCEPTION WHEN raise_exception THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'TEST FAILED: unrelated caller approved'; END IF;
  PERFORM set_config('request.jwt.claim.sub',artist::text,true);
  PERFORM public.decide_artwork_identity(rid,false);
  IF NOT EXISTS(SELECT 1 FROM public.artworks WHERE id=cid AND global_artwork_id=cnum AND canonical_global_artwork_id IS NULL) THEN RAISE EXCEPTION 'TEST FAILED: rejection changed number'; END IF;
  PERFORM set_config('request.jwt.claim.sub',collector::text,true);
  PERFORM public.propose_artwork_identity(cid,anum);
  PERFORM set_config('request.jwt.claim.sub',artist::text,true);
  PERFORM public.decide_artwork_identity(rid,true);
  IF NOT EXISTS(SELECT 1 FROM public.artworks WHERE id=cid AND global_artwork_id=cnum AND canonical_global_artwork_id=anum AND artist_artwork_id=aid) THEN RAISE EXCEPTION 'TEST FAILED: approval did not preserve original and share artist number'; END IF;
  denied:=false;
  BEGIN UPDATE public.artworks SET canonical_global_artwork_id=cnum WHERE id=cid; EXCEPTION WHEN raise_exception THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'TEST FAILED: approved number was altered'; END IF;
  RAISE EXCEPTION USING ERRCODE='PZ001',MESSAGE='Identity permission tests passed; roll back fixtures';
 EXCEPTION WHEN SQLSTATE 'PZ001' THEN NULL;
 END;
END $$;