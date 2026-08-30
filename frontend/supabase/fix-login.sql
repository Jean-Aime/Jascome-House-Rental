-- =====================================================
-- COMPREHENSIVE FIX: Auth 500 "Database error querying schema"
--
-- RUN EACH STEP SEPARATELY in the Supabase SQL Editor.
-- Copy one step at a time and click "Run".
--
-- AFTER RUNNING ALL STEPS:
--   Recreate admin and agent users via:
--   Dashboard > Authentication > Users > Add User
-- =====================================================


-- =====================================================
-- STEP 0: Ensure all required columns exist
-- =====================================================

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS verification_status text DEFAULT 'unverified';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS verification_submitted_at timestamptz;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS verification_rejection_reason text;


-- =====================================================
-- STEP 1: Remove broken manually-inserted users
-- =====================================================

DELETE FROM profiles WHERE id IN (
  SELECT id FROM auth.users
  WHERE email IN ('admin@rwandaprop.rw', 'agent@rwandaprop.rw')
);

DELETE FROM auth.users
WHERE email IN ('admin@rwandaprop.rw', 'agent@rwandaprop.rw');


-- =====================================================
-- STEP 2: Fix the handle_new_user trigger
-- =====================================================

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

  RETURN NEW;
END;
$$;


-- =====================================================
-- STEP 3: Ensure the trigger is properly attached
-- =====================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();


-- =====================================================
-- STEP 4: Ensure all existing users have profiles
-- =====================================================

INSERT INTO profiles (id, full_name, email, phone, role, verified)
SELECT
  au.id,
  COALESCE(au.raw_user_meta_data->>'full_name', ''),
  au.email,
  COALESCE(au.raw_user_meta_data->>'phone', ''),
  LOWER(COALESCE(au.raw_user_meta_data->>'role', 'buyer')),
  true
FROM auth.users au
LEFT JOIN profiles p ON p.id = au.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;


-- =====================================================
-- STEP 5: Sync profile roles that may have drifted
-- =====================================================

UPDATE profiles p
SET role = 'agent'
WHERE EXISTS (
  SELECT 1 FROM agents a WHERE a.user_id = p.id
)
AND p.role NOT IN ('admin');

UPDATE profiles p
SET role = 'developer'
WHERE EXISTS (
  SELECT 1 FROM developers d WHERE d.user_id = p.id
)
AND p.role NOT IN ('admin');

UPDATE profiles p
SET role = COALESCE(
  (SELECT au.raw_user_meta_data->>'role' FROM auth.users au WHERE au.id = p.id),
  'buyer'
)
WHERE p.role = 'buyer';


-- =====================================================
-- STEP 6: Add missing FK constraint
--   appointments.user_id -> profiles.id
-- =====================================================

DELETE FROM appointments
WHERE user_id NOT IN (SELECT id FROM profiles);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'appointments_user_id_fkey'
    AND conrelid = 'appointments'::regclass
  ) THEN
    ALTER TABLE appointments
      ADD CONSTRAINT appointments_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
  END IF;
END
$$;


-- =====================================================
-- STEP 7: Verify everything
-- =====================================================

SELECT
  au.email,
  p.role AS profile_role,
  CASE WHEN a.id IS NOT NULL THEN 'yes' ELSE 'no' END AS has_agents_row,
  CASE WHEN d.id IS NOT NULL THEN 'yes' ELSE 'no' END AS has_developers_row
FROM auth.users au
JOIN profiles p ON p.id = au.id
LEFT JOIN agents a ON a.user_id = au.id
LEFT JOIN developers d ON d.user_id = au.id
ORDER BY au.email;

NOTIFY pgrst, 'reload schema';
