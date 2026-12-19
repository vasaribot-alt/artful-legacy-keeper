CREATE FUNCTION public.send_collector_verification(_collector_artwork_id uuid, _artist_id uuid, _share_name boolean DEFAULT false, _provenance text DEFAULT '') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF length(coalesce(_provenance,''))>4000 THEN RAISE EXCEPTION 'Keep shared provenance under 4,000 characters'; END IF;
 PERFORM public.request_artist_verification(_collector_artwork_id,_artist_id);
 UPDATE public.artwork_identity_requests SET collector_details = (collector_details - 'collector_name') || jsonb_build_object('collector_name',CASE WHEN _share_name THEN collector_details->>'collector_name' ELSE NULL END,'shared_provenance',btrim(coalesce(_provenance,''))) WHERE collector_artwork_id=_collector_artwork_id AND collector_id=auth.uid() AND status='pending';
END $$;
REVOKE ALL ON FUNCTION public.send_collector_verification(uuid,uuid,boolean,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.send_collector_verification(uuid,uuid,boolean,text) TO authenticated;