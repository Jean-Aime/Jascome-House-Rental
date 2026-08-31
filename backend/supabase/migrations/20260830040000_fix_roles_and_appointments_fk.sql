/*
 * FIX: Profile roles + appointments FK embed
 *
 * Problem 1: fix-login.sql Step 4 hardcoded role='buyer' for all missing profiles,
 *   so developer/agent users got the wrong role. Fix by syncing profile.role
 *   with the actual role in auth.users metadata and with table membership.
 *
 * Problem 2: The appointments query uses PostgREST embed syntax
 *   `profiles!appointments_user_id_fkey(...)` which requires a FK constraint
 *   from appointments.user_id → profiles.id. That FK doesn't exist (appointments
 *   references auth.users, not profiles). Add the FK so PostgREST can resolve the embed.
 */

-- ────────────────────────────────────────────────
-- 1. Fix existing profile roles based on metadata
-- ────────────────────────────────────────────────

-- If a user has an agents row, their profile role should be 'agent'
UPDATE profiles p
SET role = 'agent'
WHERE EXISTS (
  SELECT 1 FROM agents a WHERE a.user_id = p.id
)
AND p.role NOT IN ('admin');

-- If a user has a developers row, their profile role should be 'developer'
UPDATE profiles p
SET role = 'developer'
WHERE EXISTS (
  SELECT 1 FROM developers d WHERE d.user_id = p.id
)
AND p.role NOT IN ('admin');

-- For any profiles still at default 'buyer', try to read the real role from auth.users metadata
UPDATE profiles p
SET role = COALESCE(
  (SELECT au.raw_user_meta_data->>'role' FROM auth.users au WHERE au.id = p.id),
  'buyer'
)
WHERE p.role = 'buyer';

-- ────────────────────────────────────────────────
-- 2. Add FK constraint: appointments.user_id → profiles.id
--    (enables PostgREST `profiles!appointments_user_id_fkey` embed)
-- ────────────────────────────────────────────────

-- First, clean up any orphaned appointments (user_id with no matching profile)
-- This shouldn't happen but is a safety net
DELETE FROM appointments
WHERE user_id NOT IN (SELECT id FROM profiles);

-- Add the FK constraint (skip if already exists)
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

-- ────────────────────────────────────────────────
-- 3. Strengthen the handle_new_user() trigger
-- ────────────────────────────────────────────────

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
  -- Validate role value
  IF _role NOT IN ('buyer', 'agent', 'developer', 'admin') THEN
    _role := 'buyer';
  END IF;
  _full_name := COALESCE(_meta->>'full_name', '');
  _email  := NEW.email;
  _phone  := COALESCE(_meta->>'phone', '');

  -- Always create the profiles row with the CORRECT role
  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (NEW.id, _full_name, _email, _phone, _role)
  ON CONFLICT (id) DO UPDATE SET
    full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), profiles.full_name),
    email     = COALESCE(NULLIF(EXCLUDED.email, ''), profiles.email),
    phone     = COALESCE(NULLIF(EXCLUDED.phone, ''), profiles.phone),
    role      = EXCLUDED.role;

  -- Agent: also create an agents row
  IF _role = 'agent' THEN
    INSERT INTO public.agents (
      user_id, name, email, phone, agency,
      bio, specialties, experience_years, languages
    ) VALUES (
      NEW.id,
      _full_name,
      _email,
      _phone,
      COALESCE(_meta->>'agency', ''),
      COALESCE(_meta->>'bio', ''),
      COALESCE(
        ARRAY(SELECT jsonb_array_elements_text(_meta->'specialties')),
        '{}'::text[]
      ),
      COALESCE((_meta->>'experience')::int, 0),
      COALESCE(
        ARRAY(SELECT jsonb_array_elements_text(_meta->'languages')),
        ARRAY['English']::text[]
      )
    )
    ON CONFLICT DO NOTHING;
  END IF;

  -- Developer: also create a developers row
  IF _role = 'developer' THEN
    INSERT INTO public.developers (
      user_id, name, email, phone, website,
      description, established, specialties
    ) VALUES (
      NEW.id,
      _full_name,
      _email,
      _phone,
      COALESCE(_meta->>'website', ''),
      COALESCE(_meta->>'description', ''),
      COALESCE((_meta->>'established')::int, NULL),
      COALESCE(
        ARRAY(SELECT jsonb_array_elements_text(_meta->'specialties')),
        '{}'::text[]
      )
    )
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

-- ────────────────────────────────────────────────
-- 4. Verify
-- ────────────────────────────────────────────────

-- Show all users with their corrected roles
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

-- Force PostgREST schema reload
NOTIFY pgrst, 'reload schema';
