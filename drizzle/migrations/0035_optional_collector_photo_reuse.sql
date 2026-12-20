CREATE FUNCTION public.send_collector_verification_with_photo(_collector_artwork_id uuid, _artist_id uuid, _share_name boolean DEFAULT false, _provenance text DEFAULT '', _allow_photo_copy boolean DEFAULT false) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 PERFORM public.send_collector_verification(_collector_artwork_id,_artist_id,_share_name,_provenance);
 UPDATE public.artwork_identity_requests SET collector_details=collector_details || jsonb_build_object('allow_photo_copy',coalesce(_allow_photo_copy,false)) WHERE collector_artwork_id=_collector_artwork_id AND collector_id=auth.uid() AND status='pending';
END $$;
REVOKE ALL ON FUNCTION public.send_collector_verification_with_photo(uuid,uuid,boolean,text,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.send_collector_verification_with_photo(uuid,uuid,boolean,text,boolean) TO authenticated;

CREATE FUNCTION public.finish_collector_photo_verification(_request_id uuid, _artist_id uuid, _photo_path text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.artwork_identity_requests; artwork uuid; photo_bytes bigint; photo_mime text; quota record; old_sub text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Photo copying requires the secure service'; END IF;
 SELECT * INTO r FROM public.artwork_identity_requests WHERE id=_request_id FOR UPDATE;
 IF r.id IS NULL OR r.artist_id<>_artist_id OR r.status<>'pending' OR NOT public.has_role(_artist_id,'artist') THEN RAISE EXCEPTION 'This request is not awaiting this artist'; END IF;
 IF r.collector_details->'allow_photo_copy' IS DISTINCT FROM 'true'::jsonb THEN RAISE EXCEPTION 'The collector has not permitted photo copying'; END IF;
 IF coalesce(nullif(r.collector_details->>'image_web_path',''),nullif(r.collector_details->>'image_path','')) IS NULL THEN RAISE EXCEPTION 'No photograph was shared'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.artworks WHERE id=r.collector_artwork_id AND owner_id=r.collector_id AND role_context='collector' AND NOT protected_display) THEN RAISE EXCEPTION 'The collector photograph is no longer available for copying'; END IF;
 IF _photo_path IS NULL OR _photo_path NOT LIKE _artist_id::text || '/collector-photo/' || _request_id::text || '/%' OR _photo_path LIKE '%..%' THEN RAISE EXCEPTION 'Invalid copied photo location'; END IF;
 SELECT (metadata->>'size')::bigint,metadata->>'mimetype' INTO photo_bytes,photo_mime FROM storage.objects WHERE bucket_id='artwork-images' AND name=_photo_path;
 IF photo_bytes IS NULL OR photo_bytes<=0 OR photo_mime NOT IN ('image/jpeg','image/png','image/webp','image/gif') THEN RAISE EXCEPTION 'The copied photograph is not available'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_artist_id::text,0));
 SELECT * INTO quota FROM public.get_user_storage_status(_artist_id);
 IF quota.quota_bytes IS NULL OR quota.used_bytes+photo_bytes>quota.quota_bytes THEN RAISE EXCEPTION 'Storage allowance exceeded; verify without copying the photograph or increase your allowance'; END IF;
 old_sub:=current_setting('request.jwt.claim.sub',true);
 PERFORM set_config('request.jwt.claim.sub',_artist_id::text,true);
 artwork:=public.verify_collector_artwork(_request_id,NULL);
 UPDATE public.artworks SET protected_display=true WHERE id=artwork AND owner_id=_artist_id AND role_context='artist';
 INSERT INTO public.artwork_images(artwork_id,storage_path,display_order,file_size,original_size,mime_type) VALUES(artwork,_photo_path,0,photo_bytes,photo_bytes,photo_mime);
 UPDATE public.artwork_identity_requests SET collector_details=collector_details || jsonb_build_object('photo_copied',true) WHERE id=r.id;
 PERFORM set_config('request.jwt.claim.sub',coalesce(old_sub,''),true);
 RETURN artwork;
END $$;
REVOKE ALL ON FUNCTION public.finish_collector_photo_verification(uuid,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.finish_collector_photo_verification(uuid,uuid,text) TO service_role;
COMMENT ON FUNCTION public.finish_collector_photo_verification(uuid,uuid,text) IS 'Secure photo-copy completion only: adds a new protected artist record, never replaces existing catalogue images.';