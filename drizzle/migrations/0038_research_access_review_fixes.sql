CREATE OR REPLACE FUNCTION public.decide_institution(_institution_id uuid, _approve boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'foundation') THEN RAISE EXCEPTION 'Only GARF can approve a university.'; END IF;
  IF EXISTS (SELECT 1 FROM public.institutions WHERE id = _institution_id AND owner_id = auth.uid())
     OR EXISTS (SELECT 1 FROM public.institution_members WHERE institution_id = _institution_id AND user_id = auth.uid()) THEN
    RAISE EXCEPTION 'You cannot decide on your own university. Another GARF person must review it.';
  END IF;
  UPDATE public.institutions SET status = CASE WHEN _approve THEN 'approved' ELSE 'declined' END,
    decided_at = now(), decided_by = auth.uid(), updated_at = now() WHERE id = _institution_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'University not found.'; END IF;
END $$;

DROP FUNCTION public.get_research_artworks(uuid, text, integer, integer);
CREATE FUNCTION public.get_research_artworks(_artist_id uuid, _search text, _limit integer, _offset integer)
RETURNS TABLE(id uuid, title text, year integer, artwork_type text, medium text, support text, dimensions text, height numeric, width numeric, depth numeric, series text, signed text, global_artwork_id integer, image_id uuid, image_protected boolean, image_bucket text, image_path text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE _s text := nullif(btrim(coalesce(_search, '')), '');
BEGIN
  IF NOT public.has_research_access(auth.uid(), _artist_id) THEN RAISE EXCEPTION 'The artist has not approved access.'; END IF;
  IF _s IS NOT NULL THEN _s := '%' || replace(replace(replace(_s, '\', '\\'), '%', '\%'), '_', '\_') || '%'; END IF;
  RETURN QUERY
  SELECT a.id, a.title, a.year, a.artwork_type, a.medium, a.support, a.dimensions, a.height, a.width, a.depth, a.series, a.signed, a.global_artwork_id,
    img.image_id, (img.image_id IS NOT NULL AND a.protected_display), img.bucket, img.path
  FROM public.artworks a
  LEFT JOIN LATERAL (
    SELECT ai.id AS image_id,
           CASE WHEN a.protected_display THEN NULL WHEN ai.web_storage_path IS NOT NULL THEN 'artwork-images-web' ELSE 'artwork-images' END AS bucket,
           CASE WHEN a.protected_display THEN NULL WHEN ai.web_storage_path IS NOT NULL THEN ai.web_storage_path ELSE ai.storage_path END AS path
    FROM public.artwork_images ai
    WHERE ai.artwork_id = a.id AND (NOT a.protected_display OR ai.protected_storage_path IS NOT NULL)
    ORDER BY ai.display_order NULLS LAST, ai.created_at LIMIT 1
  ) img ON true
  WHERE a.owner_id = _artist_id AND coalesce(a.role_context, 'artist') = 'artist'
    AND (_s IS NULL OR a.title ILIKE _s OR a.series ILIKE _s)
  ORDER BY a.year DESC NULLS LAST, a.created_at DESC, a.id
  LIMIT least(greatest(coalesce(_limit, 24), 1), 60) OFFSET greatest(coalesce(_offset, 0), 0);
END $$;
REVOKE EXECUTE ON FUNCTION public.get_research_artworks(uuid, text, integer, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_research_artworks(uuid, text, integer, integer) TO authenticated, service_role;