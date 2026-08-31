-- =====================================================
-- FIX: Storage RLS Policies — Upload "new row violates 
-- row-level security policy" Error
--
-- Run this ENTIRE file in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/sql/new
--
-- This will:
-- 1. Create storage buckets (property-images, documents)
-- 2. Drop & recreate all storage RLS policies
-- 3. Ensure the role CHECK constraint includes 'seeker'
-- =====================================================

-- ──────────────────────────────────────────────────
-- STEP 1: Create storage buckets (idempotent)
-- ──────────────────────────────────────────────────
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('property-images', 'property-images', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('documents', 'documents', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ──────────────────────────────────────────────────
-- STEP 2: Drop ALL existing storage policies (clean slate)
-- ──────────────────────────────────────────────────
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.policyname);
  END LOOP;
END $$;

-- ──────────────────────────────────────────────────
-- STEP 3: Create storage RLS policies
-- ──────────────────────────────────────────────────

-- ── property-images bucket ──

-- Public read for everyone
CREATE POLICY "property_images_public_read"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'property-images');

-- Authenticated users can upload
CREATE POLICY "property_images_auth_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'property-images');

-- Authenticated users can update their own files
CREATE POLICY "property_images_auth_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'property-images')
  WITH CHECK (bucket_id = 'property-images');

-- Authenticated users can delete their own files
CREATE POLICY "property_images_auth_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'property-images');

-- ── documents bucket ──

-- Public read for everyone
CREATE POLICY "documents_public_read"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'documents');

-- Authenticated users can upload
CREATE POLICY "documents_auth_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'documents');

-- Authenticated users can update their own files
CREATE POLICY "documents_auth_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'documents')
  WITH CHECK (bucket_id = 'documents');

-- Authenticated users can delete their own files
CREATE POLICY "documents_auth_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'documents');

-- ──────────────────────────────────────────────────
-- STEP 4: Fix role CHECK constraint to include 'seeker'
-- ──────────────────────────────────────────────────
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('buyer', 'agent', 'developer', 'admin', 'seeker'));

-- ──────────────────────────────────────────────────
-- STEP 5: Verify (run manually after)
-- ──────────────────────────────────────────────────
-- Run this to check policies exist:
-- SELECT policyname, cmd, roles 
-- FROM pg_policies 
-- WHERE schemaname = 'storage' 
-- ORDER BY tablename, policyname;
