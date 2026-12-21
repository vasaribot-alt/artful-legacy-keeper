ALTER TABLE public.institutions
  ADD COLUMN kind text NOT NULL DEFAULT 'academy' CHECK (kind IN ('academy','museum'));

DROP FUNCTION public.register_institution(text, text, text, text);
CREATE FUNCTION public.register_institution(_name text, _city text, _country text, _website text, _kind text DEFAULT 'academy') RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _id uuid; _n text := btrim(coalesce(_name, '')); _k text := coalesce(_kind, 'academy');
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Sign in first.'; END IF;
  IF _k NOT IN ('academy','museum') THEN RAISE EXCEPTION 'Choose an art academy, university or museum.'; END IF;
  IF length(_n) < 2 OR length(_n) > 200 THEN RAISE EXCEPTION 'Enter the name of the institution.'; END IF;
  IF EXISTS (SELECT 1 FROM public.institutions WHERE owner_id = _uid) THEN RAISE EXCEPTION 'You have already registered an institution.'; END IF;
  INSERT INTO public.institutions (owner_id, name, city, country, website, kind)
  VALUES (_uid, _n, nullif(left(btrim(coalesce(_city, '')), 120), ''), nullif(left(btrim(coalesce(_country, '')), 120), ''), nullif(left(btrim(coalesce(_website, '')), 300), ''), _k)
  RETURNING id INTO _id;
  INSERT INTO public.user_roles (user_id, role) VALUES (_uid, 'institution') ON CONFLICT (user_id, role) DO NOTHING;
  RETURN _id;
END $$;
REVOKE EXECUTE ON FUNCTION public.register_institution(text, text, text, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.register_institution(text, text, text, text, text) TO authenticated, service_role;

DROP FUNCTION public.list_institutions_admin();
CREATE FUNCTION public.list_institutions_admin()
RETURNS TABLE(id uuid, name text, city text, country text, website text, status text, created_at timestamptz, owner_name text, owner_email text, staff_count bigint, kind text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'foundation') THEN RAISE EXCEPTION 'Not allowed.'; END IF;
  RETURN QUERY
  SELECT i.id, i.name, i.city, i.country, i.website, i.status, i.created_at, p.full_name, u.email::text,
    (SELECT count(*) FROM public.institution_members m WHERE m.institution_id = i.id), i.kind
  FROM public.institutions i
  LEFT JOIN public.profiles p ON p.user_id = i.owner_id
  LEFT JOIN auth.users u ON u.id = i.owner_id
  ORDER BY (i.status = 'pending') DESC, i.created_at DESC, i.id;
END $$;
REVOKE EXECUTE ON FUNCTION public.list_institutions_admin() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.list_institutions_admin() TO authenticated, service_role;

DROP FUNCTION public.list_my_research_requests();
CREATE FUNCTION public.list_my_research_requests()
RETURNS TABLE(request_id uuid, institution_name text, institution_city text, institution_country text, institution_website text, requester_name text, requester_email text, purpose text, status text, created_at timestamptz, institution_kind text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, i.name, i.city, i.country, i.website, p.full_name, u.email::text, r.purpose, r.status, r.created_at, i.kind
  FROM public.research_access_requests r
  JOIN public.institutions i ON i.id = r.institution_id AND i.status = 'approved'
  LEFT JOIN public.profiles p ON p.user_id = r.requester_id
  LEFT JOIN auth.users u ON u.id = r.requester_id
  WHERE r.artist_id = auth.uid() AND r.status IN ('pending','approved')
  ORDER BY (r.status = 'pending') DESC, r.created_at DESC, r.id
$$;
REVOKE EXECUTE ON FUNCTION public.list_my_research_requests() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.list_my_research_requests() TO authenticated, service_role;

-- Student links belong to art academies and universities only.
CREATE OR REPLACE FUNCTION public.get_academy_public(_code text)
RETURNS TABLE(name text, city text, country text, website text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT i.name, i.city, i.country, i.website FROM public.institutions i
  WHERE i.status = 'approved' AND i.kind = 'academy' AND i.student_link_code = lower(btrim(coalesce(_code, '')))
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user_academy() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _code text; _inst uuid;
BEGIN
  BEGIN
    _code := lower(btrim(coalesce(NEW.raw_user_meta_data ->> 'academy', '')));
    IF _code <> '' AND coalesce(NEW.raw_user_meta_data ->> 'role', 'artist') = 'artist' THEN
      SELECT id INTO _inst FROM public.institutions WHERE status = 'approved' AND kind = 'academy' AND student_link_code = _code;
      IF _inst IS NOT NULL THEN
        INSERT INTO public.institution_students (institution_id, user_id, share_name)
        VALUES (_inst, NEW.id, coalesce(NEW.raw_user_meta_data ->> 'academy_share_name', '') = 'true')
        ON CONFLICT (institution_id, user_id) DO NOTHING;
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.join_academy(_code text, _share_name boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _inst uuid;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Sign in first.'; END IF;
  IF NOT public.has_role(_uid, 'artist') THEN RAISE EXCEPTION 'Only artist accounts can join an academy''s list.'; END IF;
  SELECT id INTO _inst FROM public.institutions WHERE status = 'approved' AND kind = 'academy' AND student_link_code = lower(btrim(coalesce(_code, '')));
  IF _inst IS NULL THEN RAISE EXCEPTION 'This academy link is not active.'; END IF;
  INSERT INTO public.institution_students (institution_id, user_id, share_name)
  VALUES (_inst, _uid, coalesce(_share_name, false))
  ON CONFLICT (institution_id, user_id) DO UPDATE SET share_name = EXCLUDED.share_name;
END $$;