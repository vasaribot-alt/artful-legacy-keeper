CREATE TABLE public.institutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL UNIQUE,
  name text NOT NULL,
  city text,
  country text,
  website text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','declined')),
  decided_at timestamptz,
  decided_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.institutions TO authenticated;
GRANT ALL ON public.institutions TO service_role;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.institution_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  email text NOT NULL,
  added_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, user_id)
);
CREATE INDEX institution_members_user_idx ON public.institution_members (user_id, institution_id);
GRANT SELECT ON public.institution_members TO authenticated;
GRANT ALL ON public.institution_members TO service_role;
ALTER TABLE public.institution_members ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.research_access_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  requester_id uuid NOT NULL,
  artist_id uuid NOT NULL,
  purpose text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','declined','revoked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);
CREATE UNIQUE INDEX research_access_open_idx ON public.research_access_requests (requester_id, artist_id) WHERE status IN ('pending','approved');
CREATE INDEX research_access_artist_idx ON public.research_access_requests (artist_id, status);
CREATE INDEX research_access_requester_idx ON public.research_access_requests (requester_id, created_at DESC);
CREATE INDEX research_access_institution_idx ON public.research_access_requests (institution_id);
GRANT SELECT ON public.research_access_requests TO authenticated;
GRANT ALL ON public.research_access_requests TO service_role;
ALTER TABLE public.research_access_requests ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.user_institution_ids() RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM public.institutions WHERE owner_id = auth.uid()
  UNION
  SELECT institution_id FROM public.institution_members WHERE user_id = auth.uid()
$$;
REVOKE EXECUTE ON FUNCTION public.user_institution_ids() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.user_institution_ids() TO authenticated, service_role;

CREATE POLICY "Staff and GARF can view institutions" ON public.institutions FOR SELECT TO authenticated
USING (id IN (SELECT public.user_institution_ids()) OR (SELECT public.has_role((SELECT auth.uid()), 'foundation'::public.app_role)));
CREATE POLICY "Staff can view their institution's staff" ON public.institution_members FOR SELECT TO authenticated
USING (institution_id IN (SELECT public.user_institution_ids()));
CREATE POLICY "Requester and artist can view requests" ON public.research_access_requests FOR SELECT TO authenticated
USING (requester_id = (SELECT auth.uid()) OR artist_id = (SELECT auth.uid()));

-- Internal helpers (called only from the functions below)
CREATE FUNCTION public.active_research_institution(_user uuid) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT i.id FROM public.institutions i
  WHERE i.status = 'approved'
    AND (i.owner_id = _user OR EXISTS (SELECT 1 FROM public.institution_members m WHERE m.institution_id = i.id AND m.user_id = _user))
  ORDER BY i.created_at LIMIT 1
$$;
REVOKE EXECUTE ON FUNCTION public.active_research_institution(uuid) FROM public, anon, authenticated;

CREATE FUNCTION public.has_research_access(_user uuid, _artist uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.research_access_requests r
    JOIN public.institutions i ON i.id = r.institution_id
    WHERE r.requester_id = _user AND r.artist_id = _artist AND r.status = 'approved'
      AND i.status = 'approved'
      AND (i.owner_id = _user OR EXISTS (SELECT 1 FROM public.institution_members m WHERE m.institution_id = i.id AND m.user_id = _user))
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_research_access(uuid, uuid) FROM public, anon, authenticated;

CREATE FUNCTION public.register_institution(_name text, _city text, _country text, _website text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _id uuid; _n text := btrim(coalesce(_name, ''));
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Sign in first.'; END IF;
  IF length(_n) < 2 OR length(_n) > 200 THEN RAISE EXCEPTION 'Enter the name of the university.'; END IF;
  IF EXISTS (SELECT 1 FROM public.institutions WHERE owner_id = _uid) THEN RAISE EXCEPTION 'You have already registered a university.'; END IF;
  INSERT INTO public.institutions (owner_id, name, city, country, website)
  VALUES (_uid, _n, nullif(left(btrim(coalesce(_city, '')), 120), ''), nullif(left(btrim(coalesce(_country, '')), 120), ''), nullif(left(btrim(coalesce(_website, '')), 300), ''))
  RETURNING id INTO _id;
  INSERT INTO public.user_roles (user_id, role) VALUES (_uid, 'institution') ON CONFLICT (user_id, role) DO NOTHING;
  RETURN _id;
END $$;

CREATE FUNCTION public.decide_institution(_institution_id uuid, _approve boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'foundation') THEN RAISE EXCEPTION 'Only GARF can approve a university.'; END IF;
  UPDATE public.institutions SET status = CASE WHEN _approve THEN 'approved' ELSE 'declined' END,
    decided_at = now(), decided_by = auth.uid(), updated_at = now() WHERE id = _institution_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'University not found.'; END IF;
END $$;

CREATE FUNCTION public.list_institutions_admin()
RETURNS TABLE(id uuid, name text, city text, country text, website text, status text, created_at timestamptz, owner_name text, owner_email text, staff_count bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'foundation') THEN RAISE EXCEPTION 'Not allowed.'; END IF;
  RETURN QUERY
  SELECT i.id, i.name, i.city, i.country, i.website, i.status, i.created_at, p.full_name, u.email::text,
    (SELECT count(*) FROM public.institution_members m WHERE m.institution_id = i.id)
  FROM public.institutions i
  LEFT JOIN public.profiles p ON p.user_id = i.owner_id
  LEFT JOIN auth.users u ON u.id = i.owner_id
  ORDER BY (i.status = 'pending') DESC, i.created_at DESC, i.id;
END $$;

CREATE FUNCTION public.add_institution_member(_email text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _inst uuid; _member uuid; _e text := lower(btrim(coalesce(_email, '')));
BEGIN
  SELECT id INTO _inst FROM public.institutions WHERE owner_id = _uid;
  IF _inst IS NULL THEN RAISE EXCEPTION 'Only the person who registered the university can add employees.'; END IF;
  IF _e = '' THEN RAISE EXCEPTION 'Enter an email address.'; END IF;
  SELECT u.id INTO _member FROM auth.users u WHERE lower(u.email) = _e AND u.email_confirmed_at IS NOT NULL LIMIT 1;
  IF _member IS NULL THEN RAISE EXCEPTION 'No GARF account uses this email. Ask your colleague to register first.'; END IF;
  IF _member = _uid THEN RAISE EXCEPTION 'You already have access as the university''s administrator.'; END IF;
  IF EXISTS (SELECT 1 FROM public.institution_members WHERE institution_id = _inst AND user_id = _member) THEN RAISE EXCEPTION 'This employee has already been added.'; END IF;
  INSERT INTO public.institution_members (institution_id, user_id, email) VALUES (_inst, _member, _e);
  INSERT INTO public.user_roles (user_id, role) VALUES (_member, 'institution') ON CONFLICT (user_id, role) DO NOTHING;
END $$;

CREATE FUNCTION public.remove_institution_member(_member_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM public.institution_members m USING public.institutions i
  WHERE m.id = _member_id AND i.id = m.institution_id AND i.owner_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Employee not found.'; END IF;
END $$;

CREATE FUNCTION public.list_research_artists(_search text, _only_mine boolean, _limit integer, _offset integer)
RETURNS TABLE(artist_id uuid, full_name text, global_artist_id integer, country text, request_id uuid, request_status text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid();
  _s text := nullif(btrim(coalesce(_search, '')), '');
BEGIN
  IF public.active_research_institution(_uid) IS NULL THEN RAISE EXCEPTION 'Your university does not have approved access.'; END IF;
  IF _s IS NOT NULL THEN _s := '%' || replace(replace(replace(_s, '\', '\\'), '%', '\%'), '_', '\_') || '%'; END IF;
  RETURN QUERY
  SELECT p.user_id, p.full_name, p.global_artist_id, p.country, r.id, r.status
  FROM public.profiles p
  LEFT JOIN LATERAL (
    SELECT q.id, q.status FROM public.research_access_requests q
    WHERE q.requester_id = _uid AND q.artist_id = p.user_id
    ORDER BY q.created_at DESC LIMIT 1
  ) r ON true
  WHERE p.user_id <> _uid
    AND btrim(coalesce(p.full_name, '')) <> ''
    AND EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = p.user_id AND ur.role = 'artist')
    AND (_s IS NULL OR p.full_name ILIKE _s)
    AND (NOT coalesce(_only_mine, false) OR r.status IN ('pending','approved'))
  ORDER BY lower(p.full_name), p.user_id
  LIMIT least(greatest(coalesce(_limit, 25), 1), 50) OFFSET greatest(coalesce(_offset, 0), 0);
END $$;

CREATE FUNCTION public.request_research_access(_artist_id uuid, _purpose text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _inst uuid; _id uuid; _p text := btrim(coalesce(_purpose, ''));
BEGIN
  _inst := public.active_research_institution(_uid);
  IF _inst IS NULL THEN RAISE EXCEPTION 'Your university does not have approved access.'; END IF;
  IF _artist_id = _uid THEN RAISE EXCEPTION 'You cannot request access to your own records.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _artist_id AND role = 'artist') THEN RAISE EXCEPTION 'Artist not found.'; END IF;
  IF length(_p) < 10 OR length(_p) > 1000 THEN RAISE EXCEPTION 'Describe the research purpose in 10 to 1000 characters.'; END IF;
  IF EXISTS (SELECT 1 FROM public.research_access_requests WHERE requester_id = _uid AND artist_id = _artist_id AND status IN ('pending','approved')) THEN
    RAISE EXCEPTION 'You have already asked this artist.';
  END IF;
  INSERT INTO public.research_access_requests (institution_id, requester_id, artist_id, purpose)
  VALUES (_inst, _uid, _artist_id, _p) RETURNING id INTO _id;
  RETURN _id;
END $$;

CREATE FUNCTION public.list_my_research_requests()
RETURNS TABLE(request_id uuid, institution_name text, institution_city text, institution_country text, institution_website text, requester_name text, requester_email text, purpose text, status text, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, i.name, i.city, i.country, i.website, p.full_name, u.email::text, r.purpose, r.status, r.created_at
  FROM public.research_access_requests r
  JOIN public.institutions i ON i.id = r.institution_id AND i.status = 'approved'
  LEFT JOIN public.profiles p ON p.user_id = r.requester_id
  LEFT JOIN auth.users u ON u.id = r.requester_id
  WHERE r.artist_id = auth.uid() AND r.status IN ('pending','approved')
  ORDER BY (r.status = 'pending') DESC, r.created_at DESC, r.id
$$;

CREATE FUNCTION public.decide_research_access(_request_id uuid, _approve boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.research_access_requests SET status = CASE WHEN _approve THEN 'approved' ELSE 'declined' END, decided_at = now()
  WHERE id = _request_id AND artist_id = auth.uid() AND status = 'pending';
  IF NOT FOUND THEN RAISE EXCEPTION 'Only the artist can decide a pending request.'; END IF;
END $$;

CREATE FUNCTION public.revoke_research_access(_request_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.research_access_requests SET status = 'revoked', decided_at = now()
  WHERE id = _request_id AND status IN ('pending','approved')
    AND ((artist_id = auth.uid() AND status = 'approved') OR requester_id = auth.uid());
  IF NOT FOUND THEN RAISE EXCEPTION 'Request not found.'; END IF;
END $$;

CREATE FUNCTION public.get_research_artist(_artist_id uuid)
RETURNS TABLE(full_name text, global_artist_id integer, nationality text, birth_year integer, biography text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_research_access(auth.uid(), _artist_id) THEN RAISE EXCEPTION 'The artist has not approved access.'; END IF;
  RETURN QUERY SELECT p.full_name, p.global_artist_id, p.nationality, p.birth_year::integer, p.biography FROM public.profiles p WHERE p.user_id = _artist_id;
END $$;

CREATE FUNCTION public.get_research_artworks(_artist_id uuid, _search text, _limit integer, _offset integer)
RETURNS TABLE(id uuid, title text, year integer, artwork_type text, medium text, support text, dimensions text, height numeric, width numeric, depth numeric, series text, signed text, global_artwork_id integer, image_bucket text, image_path text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE _s text := nullif(btrim(coalesce(_search, '')), '');
BEGIN
  IF NOT public.has_research_access(auth.uid(), _artist_id) THEN RAISE EXCEPTION 'The artist has not approved access.'; END IF;
  IF _s IS NOT NULL THEN _s := '%' || replace(replace(replace(_s, '\', '\\'), '%', '\%'), '_', '\_') || '%'; END IF;
  RETURN QUERY
  SELECT a.id, a.title, a.year, a.artwork_type, a.medium, a.support, a.dimensions, a.height, a.width, a.depth, a.series, a.signed, a.global_artwork_id,
    img.bucket, img.path
  FROM public.artworks a
  LEFT JOIN LATERAL (
    SELECT CASE WHEN a.protected_display THEN 'artwork-images-protected' WHEN ai.web_storage_path IS NOT NULL THEN 'artwork-images-web' ELSE 'artwork-images' END AS bucket,
           CASE WHEN a.protected_display THEN ai.protected_storage_path WHEN ai.web_storage_path IS NOT NULL THEN ai.web_storage_path ELSE ai.storage_path END AS path
    FROM public.artwork_images ai
    WHERE ai.artwork_id = a.id AND (NOT a.protected_display OR ai.protected_storage_path IS NOT NULL)
    ORDER BY ai.display_order NULLS LAST, ai.created_at LIMIT 1
  ) img ON true
  WHERE a.owner_id = _artist_id AND coalesce(a.role_context, 'artist') = 'artist'
    AND (_s IS NULL OR a.title ILIKE _s OR a.series ILIKE _s)
  ORDER BY a.year DESC NULLS LAST, a.created_at DESC, a.id
  LIMIT least(greatest(coalesce(_limit, 24), 1), 60) OFFSET greatest(coalesce(_offset, 0), 0);
END $$;

REVOKE EXECUTE ON FUNCTION public.register_institution(text, text, text, text), public.decide_institution(uuid, boolean), public.list_institutions_admin(), public.add_institution_member(text), public.remove_institution_member(uuid), public.list_research_artists(text, boolean, integer, integer), public.request_research_access(uuid, text), public.list_my_research_requests(), public.decide_research_access(uuid, boolean), public.revoke_research_access(uuid), public.get_research_artist(uuid), public.get_research_artworks(uuid, text, integer, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.register_institution(text, text, text, text), public.decide_institution(uuid, boolean), public.list_institutions_admin(), public.add_institution_member(text), public.remove_institution_member(uuid), public.list_research_artists(text, boolean, integer, integer), public.request_research_access(uuid, text), public.list_my_research_requests(), public.decide_research_access(uuid, boolean), public.revoke_research_access(uuid), public.get_research_artist(uuid), public.get_research_artworks(uuid, text, integer, integer) TO authenticated, service_role;