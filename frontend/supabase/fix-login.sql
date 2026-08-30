-- =====================================================
-- BULLETPROOF FIX: Run this in Supabase SQL Editor
-- Fixes the 500 login error by making profiles table
-- match exactly what the app expects
-- =====================================================

-- Step 1: Add ALL missing columns to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS verification_status text DEFAULT 'unverified';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS verification_submitted_at timestamptz;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS verification_rejection_reason text;

-- Step 2: Fix the signup trigger (idempotent, won't crash)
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
  _meta := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
  _role := COALESCE(_meta->>'role', 'buyer');
  _full_name := COALESCE(_meta->>'full_name', '');
  _email := NEW.email;
  _phone := COALESCE(_meta->>'phone', '');

  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (NEW.id, _full_name, _email, _phone, _role)
  ON CONFLICT (id) DO UPDATE SET
    full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), profiles.full_name),
    email = COALESCE(NULLIF(EXCLUDED.email, ''), profiles.email),
    phone = COALESCE(NULLIF(EXCLUDED.phone, ''), profiles.phone),
    role = EXCLUDED.role;

  IF _role = 'agent' THEN
    INSERT INTO public.agents (user_id, name, email, phone, agency, bio, specialties, experience_years, languages)
    VALUES (NEW.id, _full_name, _email, _phone, '', '', '{}'::text[], 0, ARRAY['English']::text[])
    ON CONFLICT DO NOTHING;
  END IF;

  IF _role = 'developer' THEN
    INSERT INTO public.developers (user_id, name, email, phone, website, description, specialties)
    VALUES (NEW.id, _full_name, _email, _phone, '', '', '{}'::text[])
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

-- Step 3: Ensure all profiles have the right verification status
UPDATE profiles SET verification_status = 'unverified' WHERE verification_status IS NULL;

-- Step 4: Ensure existing auth users have profiles
INSERT INTO profiles (id, full_name, email, phone, role, verified, verification_status)
SELECT au.id, COALESCE(au.raw_user_meta_data->>'full_name', ''), au.email, COALESCE(au.raw_user_meta_data->>'phone', ''), 'buyer', true, 'unverified'
FROM auth.users au
LEFT JOIN profiles p ON p.id = au.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- Step 5: Verify everything
SELECT
  au.email,
  p.role,
  p.verification_status,
  (SELECT count(*) FROM information_schema.columns WHERE table_name = 'profiles') as profile_column_count
FROM auth.users au
JOIN profiles p ON p.id = au.id;

-- Step 6: Force schema reload
NOTIFY pgrst, 'reload schema';
