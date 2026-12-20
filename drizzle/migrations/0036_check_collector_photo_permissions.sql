DO $$
DECLARE artist uuid; collector uuid; artist_name text; cid uuid:=gen_random_uuid(); rid uuid; before_count bigint; denied boolean;
BEGIN
 IF has_function_privilege('authenticated','public.finish_collector_photo_verification(uuid,uuid,text)','EXECUTE') OR has_function_privilege('anon','public.finish_collector_photo_verification(uuid,uuid,text)','EXECUTE') THEN RAISE EXCEPTION 'TEST FAILED: completion executable by an app caller'; END IF;
 IF NOT has_function_privilege('authenticated','public.send_collector_verification_with_photo(uuid,uuid,boolean,text,boolean)','EXECUTE') THEN RAISE EXCEPTION 'TEST FAILED: collectors cannot send photo permission'; END IF;
 SELECT ur.user_id,p.full_name INTO artist,artist_name FROM public.user_roles ur JOIN public.profiles p ON p.user_id=ur.user_id WHERE ur.role='artist' AND btrim(coalesce(p.full_name,''))<>'' LIMIT 1;
 SELECT user_id INTO collector FROM public.user_roles WHERE role='collector' AND user_id<>artist LIMIT 1;
 IF artist IS NULL OR collector IS NULL THEN RETURN; END IF;
 BEGIN
  PERFORM set_config('request.jwt.claim.sub',collector::text,true);
  INSERT INTO public.artworks(id,owner_id,role_context,title,artist_name,protected_display) VALUES(cid,collector,'collector','Rollback photo permission check',artist_name,false);
  PERFORM public.send_collector_verification_with_photo(cid,artist,false,'',false);
  SELECT id INTO rid FROM public.artwork_identity_requests WHERE collector_artwork_id=cid;
  IF EXISTS(SELECT 1 FROM public.artwork_identity_requests WHERE id=rid AND (collector_details->'allow_photo_copy'<>'false'::jsonb OR collector_details->>'collector_name' IS NOT NULL)) THEN RAISE EXCEPTION 'TEST FAILED: sharing defaults incorrect'; END IF;
  PERFORM set_config('request.jwt.claim.role','service_role',true);
  SELECT count(*) INTO before_count FROM public.artworks WHERE owner_id=artist AND role_context='artist';
  denied:=false;
  BEGIN PERFORM public.finish_collector_photo_verification(rid,artist,artist::text||'/collector-photo/'||rid::text||'/missing.jpg'); EXCEPTION WHEN raise_exception THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'TEST FAILED: copied without consent'; END IF;
  UPDATE public.artwork_identity_requests SET collector_details=collector_details || jsonb_build_object('allow_photo_copy',true,'image_path','missing.jpg') WHERE id=rid;
  denied:=false;
  BEGIN PERFORM public.finish_collector_photo_verification(rid,artist,artist::text||'/collector-photo/'||rid::text||'/missing.jpg'); EXCEPTION WHEN raise_exception THEN denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'TEST FAILED: verified without uploaded photograph'; END IF;
  IF (SELECT count(*) FROM public.artworks WHERE owner_id=artist AND role_context='artist')<>before_count OR (SELECT status FROM public.artwork_identity_requests WHERE id=rid)<>'pending' THEN RAISE EXCEPTION 'TEST FAILED: refused copying created or verified a work'; END IF;
  RAISE EXCEPTION USING ERRCODE='PZ001',MESSAGE='Rollback photo checks';
 EXCEPTION WHEN SQLSTATE 'PZ001' THEN NULL;
 END;
END $$;