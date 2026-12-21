ALTER TABLE public.institutions
  ADD COLUMN student_link_code text NOT NULL UNIQUE DEFAULT substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);

CREATE TABLE public.institution_students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  share_name boolean NOT NULL DEFAULT false,
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, user_id)
);
CREATE INDEX institution_students_user_idx ON public.institution_students (user_id);
GRANT SELECT ON public.institution_students TO authenticated;
GRANT ALL ON public.institution_students TO service_role;
ALTER TABLE public.institution_students ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students can view their own academy links" ON public.institution_students FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Public: what a student sees before registering through an academy's link.
CREATE FUNCTION public.get_academy_public(_code text)
RETURNS TABLE(name text, city text, country text, website text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT i.name, i.city, i.country, i.website FROM public.institutions i
  WHERE i.status = 'approved' AND i.student_link_code = lower(btrim(coalesce(_code, '')))
$$;
GRANT EXECUTE ON FUNCTION public.get_academy_public(text) TO anon, authenticated, service_role;

-- Sign-up through an academy link. Never blocks a registration.
CREATE FUNCTION public.handle_new_user_academy() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _code text; _inst uuid;
BEGIN
  BEGIN
    _code := lower(btrim(coalesce(NEW.raw_user_meta_data ->> 'academy', '')));
    IF _code <> '' AND coalesce(NEW.raw_user_meta_data ->> 'role', 'artist') = 'artist' THEN
      SELECT id INTO _inst FROM public.institutions WHERE status = 'approved' AND student_link_code = _code;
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
REVOKE EXECUTE ON FUNCTION public.handle_new_user_academy() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created_academy AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_academy();

-- An artist who already has an account uses the academy's link.
CREATE FUNCTION public.join_academy(_code text, _share_name boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _inst uuid;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Sign in first.'; END IF;
  IF NOT public.has_role(_uid, 'artist') THEN RAISE EXCEPTION 'Only artist accounts can join an academy''s list.'; END IF;
  SELECT id INTO _inst FROM public.institutions WHERE status = 'approved' AND student_link_code = lower(btrim(coalesce(_code, '')));
  IF _inst IS NULL THEN RAISE EXCEPTION 'This academy link is not active.'; END IF;
  INSERT INTO public.institution_students (institution_id, user_id, share_name)
  VALUES (_inst, _uid, coalesce(_share_name, false))
  ON CONFLICT (institution_id, user_id) DO UPDATE SET share_name = EXCLUDED.share_name;
END $$;

CREATE FUNCTION public.set_academy_name_sharing(_institution_id uuid, _share_name boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.institution_students SET share_name = coalesce(_share_name, false)
  WHERE institution_id = _institution_id AND user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Academy not found.'; END IF;
END $$;

CREATE FUNCTION public.leave_academy(_institution_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM public.institution_students WHERE institution_id = _institution_id AND user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Academy not found.'; END IF;
END $$;

CREATE FUNCTION public.list_my_academies()
RETURNS TABLE(institution_id uuid, name text, share_name boolean, joined_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT i.id, i.name, s.share_name, s.joined_at
  FROM public.institution_students s JOIN public.institutions i ON i.id = s.institution_id
  WHERE s.user_id = auth.uid() ORDER BY s.joined_at DESC, i.id
$$;

-- The academy's own overview: totals, and names only of students who agreed.
CREATE FUNCTION public.get_academy_student_summary()
RETURNS TABLE(total bigint, named bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE _inst uuid := public.active_research_institution(auth.uid());
BEGIN
  IF _inst IS NULL THEN RAISE EXCEPTION 'Your academy does not have approved access.'; END IF;
  RETURN QUERY SELECT count(*), count(*) FILTER (WHERE s.share_name)
  FROM public.institution_students s WHERE s.institution_id = _inst;
END $$;

CREATE FUNCTION public.list_academy_students(_limit integer, _offset integer)
RETURNS TABLE(student_id uuid, full_name text, joined_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE _inst uuid := public.active_research_institution(auth.uid());
BEGIN
  IF _inst IS NULL THEN RAISE EXCEPTION 'Your academy does not have approved access.'; END IF;
  RETURN QUERY
  SELECT s.user_id, p.full_name, s.joined_at
  FROM public.institution_students s
  JOIN public.profiles p ON p.user_id = s.user_id
  WHERE s.institution_id = _inst AND s.share_name
  ORDER BY s.joined_at DESC, s.user_id
  LIMIT least(greatest(coalesce(_limit, 50), 1), 100) OFFSET greatest(coalesce(_offset, 0), 0);
END $$;

REVOKE EXECUTE ON FUNCTION public.join_academy(text, boolean), public.set_academy_name_sharing(uuid, boolean), public.leave_academy(uuid), public.list_my_academies(), public.get_academy_student_summary(), public.list_academy_students(integer, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.join_academy(text, boolean), public.set_academy_name_sharing(uuid, boolean), public.leave_academy(uuid), public.list_my_academies(), public.get_academy_student_summary(), public.list_academy_students(integer, integer) TO authenticated, service_role;