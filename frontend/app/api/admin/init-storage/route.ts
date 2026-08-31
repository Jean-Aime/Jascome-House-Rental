import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * POST /api/admin/init-storage
 * Creates storage buckets and returns the SQL needed to fix RLS policies.
 * Requires SUPABASE_SERVICE_ROLE_KEY in env.
 */
export async function POST() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return NextResponse.json(
      { error: 'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY' },
      { status: 500 },
    );
  }

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const results: Record<string, string> = {};

  // 1. Create storage buckets via the Supabase storage API
  const buckets = [
    { id: 'property-images', name: 'property-images', public: true },
    { id: 'documents', name: 'documents', public: true },
  ];

  for (const bucket of buckets) {
    const { error } = await admin.storage.createBucket(bucket.id, {
      public: bucket.public,
      fileSizeLimit: 10 * 1024 * 1024, // 10MB
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    });
    if (error) {
      if (error.message?.includes('already exists')) {
        results[bucket.id] = 'already exists ✓';
      } else {
        results[bucket.id] = `error: ${error.message}`;
      }
    } else {
      results[bucket.id] = 'created ✓';
    }
  }

  // 2. The storage RLS policies MUST be created via SQL.
  //    The exec_sql RPC function may not exist, so we return the SQL
  //    for the user to run in the Supabase SQL Editor.
  const storagePoliciesSql = `
-- =====================================================
-- Storage RLS Policies (run this in Supabase SQL Editor)
-- =====================================================

-- Drop all existing storage policies first
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.policyname);
  END LOOP;
END $$;

-- property-images: public read
CREATE POLICY "property_images_public_read"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'property-images');

-- property-images: authenticated insert
CREATE POLICY "property_images_auth_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'property-images');

-- property-images: authenticated update
CREATE POLICY "property_images_auth_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'property-images')
  WITH CHECK (bucket_id = 'property-images');

-- property-images: authenticated delete
CREATE POLICY "property_images_auth_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'property-images');

-- documents: public read
CREATE POLICY "documents_public_read"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'documents');

-- documents: authenticated insert
CREATE POLICY "documents_auth_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'documents');

-- documents: authenticated update
CREATE POLICY "documents_auth_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'documents')
  WITH CHECK (bucket_id = 'documents');

-- documents: authenticated delete
CREATE POLICY "documents_auth_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'documents');

-- Fix role CHECK constraint
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('buyer', 'agent', 'developer', 'admin', 'seeker'));
`;

  // Try to run the SQL via exec_sql RPC (may or may not exist)
  let policiesCreated = false;
  try {
    const { error } = await admin.rpc('exec_sql', { sql: storagePoliciesSql }).single();
    if (!error) {
      policiesCreated = true;
    }
  } catch {
    // exec_sql doesn't exist — expected
  }

  // Also try the REST fallback
  if (!policiesCreated) {
    try {
      const resp = await fetch(`${url}/rest/v1/rpc/exec_sql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
        body: JSON.stringify({ sql: storagePoliciesSql }),
      });
      if (resp.ok) {
        policiesCreated = true;
      }
    } catch {
      // Expected — exec_sql doesn't exist
    }
  }

  if (policiesCreated) {
    results['storage_policies'] = 'created ✓';
    results['role_constraint'] = 'updated ✓';
  } else {
    results['storage_policies'] = 'NEEDS MANUAL SQL — see SQL below';
  }

  return NextResponse.json({
    message: policiesCreated
      ? 'Storage initialized successfully — buckets and RLS policies are ready.'
      : 'Buckets created. You MUST run the SQL below in Supabase SQL Editor to fix upload errors.',
    results,
    policiesCreated,
    sql: storagePoliciesSql,
    sqlEditorUrl: `${url.replace('.supabase.co', '')}/supabase.com/dashboard/project/_/sql/new`,
    note: policiesCreated
      ? undefined
      : 'Open the Supabase SQL Editor and paste the SQL from the "sql" field to fix the upload RLS error.',
  });
}
