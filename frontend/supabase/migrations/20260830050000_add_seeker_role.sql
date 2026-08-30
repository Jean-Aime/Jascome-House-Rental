-- =====================================================
-- Add 'seeker' role for Property Seekers (buy/rent only)
-- =====================================================

-- Update the handle_new_user trigger to accept 'seeker' role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _role text;
  _full_name text;
  _email text;
  _phone text;
  _meta jsonb;
BEGIN
  _meta   := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
  _role   := LOWER(COALESCE(_meta->>'role', 'buyer'));
  IF _role NOT IN ('buyer', 'agent', 'developer', 'admin', 'seeker') THEN
    _role := 'buyer';
  END IF;
  _full_name := COALESCE(_meta->>'full_name', '');
  _email  := NEW.email;
  _phone  := COALESCE(_meta->>'phone', '');

  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (NEW.id, _full_name, _email, _phone, _role)
  ON CONFLICT (id) DO UPDATE SET
    full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), profiles.full_name),
    email     = COALESCE(NULLIF(EXCLUDED.email, ''), profiles.email),
    phone     = COALESCE(NULLIF(EXCLUDED.phone, ''), profiles.phone),
    role      = EXCLUDED.role;

  IF _role = 'agent' THEN
    INSERT INTO public.agents (
      user_id, name, email, phone, agency,
      bio, specialties, experience_years, languages
    ) VALUES (
      NEW.id, _full_name, _email, _phone,
      COALESCE(_meta->>'agency', ''),
      COALESCE(_meta->>'bio', ''),
      COALESCE(ARRAY(SELECT jsonb_array_elements_text(_meta->'specialties')), '{}'::text[]),
      COALESCE((_meta->>'experience')::int, 0),
      COALESCE(ARRAY(SELECT jsonb_array_elements_text(_meta->'languages')), ARRAY['English']::text[])
    )
    ON CONFLICT DO NOTHING;
  END IF;

  IF _role = 'developer' THEN
    INSERT INTO public.developers (
      user_id, name, email, phone, website,
      description, established, specialties
    ) VALUES (
      NEW.id, _full_name, _email, _phone,
      COALESCE(_meta->>'website', ''),
      COALESCE(_meta->>'description', ''),
      COALESCE((_meta->>'established')::int, NULL),
      COALESCE(ARRAY(SELECT jsonb_array_elements_text(_meta->'specialties')), '{}'::text[])
    )
    ON CONFLICT DO NOTHING;
  END IF;

  -- 'seeker' role: only profile row is created (no agents/developers row needed)

  RETURN NEW;
END;
$$;

-- Re-attach the trigger to ensure it uses the updated function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

NOTIFY pgrst, 'reload schema';
