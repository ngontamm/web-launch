CREATE TABLE public.guests (
  code text PRIMARY KEY CHECK (code ~ '^[A-Z0-9]{1,20}$'),
  name text NOT NULL DEFAULT '',
  time_slot text NOT NULL DEFAULT '',
  note text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.guests TO service_role;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;

-- Replaces the whole guest list in one transaction.
CREATE FUNCTION public.replace_guests(p_guests jsonb)
RETURNS integer
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE n integer;
BEGIN
  DELETE FROM public.guests
  WHERE code NOT IN (SELECT g->>'code' FROM jsonb_array_elements(p_guests) g);
  INSERT INTO public.guests (code, name, time_slot, note)
  SELECT g->>'code', coalesce(g->>'name', ''), coalesce(g->>'time', ''), coalesce(g->>'note', '')
  FROM jsonb_array_elements(p_guests) g
  ON CONFLICT (code) DO UPDATE
    SET name = excluded.name, time_slot = excluded.time_slot, note = excluded.note, updated_at = now()
    WHERE (guests.name, guests.time_slot, guests.note) IS DISTINCT FROM (excluded.name, excluded.time_slot, excluded.note);
  SELECT count(*) INTO n FROM public.guests;
  RETURN n;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.replace_guests(jsonb) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.replace_guests(jsonb) TO service_role;