import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * POST /api/admin/init-storage
 * Creates storage buckets and runs DB fixes.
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

  // 1. Create storage buckets
  const buckets = [
    { id: 'property-images', name: 'property-images', public: true },
    { id: 'documents', name: 'documents', public: true },
  ];

  for (const bucket of buckets) {
    const { error } = await admin.storage.createBucket(bucket.id, {
      public: bucket.public,
      fileSizeLimit: 10 * 1024 * 1024, // 10MB
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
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

  // 2. Fix the role CHECK constraint to include 'seeker'
  const { error: roleErr } = await admin.rpc('exec_sql', {
    sql: `
      ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
      ALTER TABLE profiles ADD CONSTRAINT profiles_role_check
        CHECK (role IN ('buyer', 'agent', 'developer', 'admin', 'seeker'));
    `,
  }).single();

  // If exec_sql doesn't exist, try direct SQL via the REST API
  if (roleErr) {
    // Try using the SQL endpoint directly
    const sqlResponse = await fetch(`${url}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': serviceKey,
        'Authorization': `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({
        sql: `
          ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
          ALTER TABLE profiles ADD CONSTRAINT profiles_role_check
            CHECK (role IN ('buyer', 'agent', 'developer', 'admin', 'seeker'));
        `,
      }),
    });

    if (!sqlResponse.ok) {
      results['role_constraint'] = `manual SQL needed — run in Supabase SQL Editor`;
    } else {
      results['role_constraint'] = 'updated ✓';
    }
  } else {
    results['role_constraint'] = 'updated ✓';
  }

  return NextResponse.json({
    message: 'Storage initialization complete',
    results,
    note: 'If role_constraint says "manual SQL needed", run this in Supabase SQL Editor:\n\nALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;\nALTER TABLE profiles ADD CONSTRAINT profiles_role_check CHECK (role IN (\'buyer\', \'agent\', \'developer\', \'admin\', \'seeker\'));',
  });
}
