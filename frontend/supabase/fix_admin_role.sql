-- =====================================================
-- FIX: Set admin role for manually-created users
--
-- Run this in Supabase SQL Editor to fix users who were
-- created via the Supabase dashboard instead of sign-up.
-- =====================================================

-- Step 1: See what roles your users currently have
SELECT
  au.id,
  au.email,
  p.id AS has_profile,
  COALESCE(p.role, 'NO PROFILE') AS current_role
FROM auth.users au
LEFT JOIN profiles p ON p.id = au.id
ORDER BY au.email;

-- Step 2: Create missing profile rows for any user without one
INSERT INTO profiles (id, full_name, email, phone, role, verified)
SELECT
  au.id,
  COALESCE(au.raw_user_meta_data->>'full_name', au.email, ''),
  au.email,
  COALESCE(au.raw_user_meta_data->>'phone', ''),
  LOWER(COALESCE(au.raw_user_meta_data->>'role', 'buyer')),
  true
FROM auth.users au
LEFT JOIN profiles p ON p.id = au.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- Step 3: Set YOUR admin email to role = 'admin'
-- ⚠️ CHANGE THE EMAIL BELOW to match your admin account
UPDATE profiles
SET role = 'admin'
WHERE email = 'admin@rwandaprop.rw';

-- Step 4: Verify the fix
SELECT
  au.email,
  p.role
FROM auth.users au
JOIN profiles p ON p.id = au.id
ORDER BY au.email;

NOTIFY pgrst, 'reload schema';
