import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * GET /api/admin/storage-status
 * Returns storage bucket status, storage policies, and DB migration status.
 * Requires SUPABASE_SERVICE_ROLE_KEY in env.
 */
export async function GET() {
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

  try {
    // 1. List all storage buckets
    const { data: buckets, error: bucketsError } = await admin.storage.listBuckets();

    // 2. Get storage policies via RPC (or fallback to REST query)
    let storagePolicies: Array<{
      policyname: string;
      tablename: string;
      permissive: string;
      roles: string[];
      cmd: string;
      qual: string | null;
      with_check: string | null;
    }> = [];

    // Try the exec_sql RPC approach first
    const policySql = `
      SELECT
        schemaname,
        tablename,
        policyname,
        permissive,
        roles,
        cmd,
        qual,
        with_check
      FROM pg_policies
      WHERE schemaname = 'storage'
      ORDER BY tablename, policyname;
    `;

    const { data: rpcData, error: rpcError } = await admin
      .rpc('exec_sql', { sql: policySql })
      .single();

    if (!rpcError && rpcData) {
      // exec_sql returned a string, try to parse it
      try {
        storagePolicies = JSON.parse(rpcData as string);
      } catch {
        // exec_sql might return raw text — skip
      }
    }

    // Fallback: query the information_schema via REST
    if (storagePolicies.length === 0) {
      // We can't directly query pg_policies via PostgREST, so use the
      // Supabase SQL endpoint as a fallback
      try {
        const resp = await fetch(`${url}/rest/v1/rpc/exec_sql`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
          body: JSON.stringify({ sql: policySql }),
        });
        if (resp.ok) {
          const result = await resp.json();
          if (typeof result === 'string') {
            storagePolicies = JSON.parse(result);
          } else if (Array.isArray(result)) {
            storagePolicies = result;
          }
        }
      } catch {
        // Ignore — we'll show what we have
      }
    }

    // 3. Get DB-level tables and RLS status
    const tablesSql = `
      SELECT
        t.tablename,
        t.rowsecurity AS rls_enabled
      FROM pg_tables t
      WHERE t.schemaname = 'public'
      ORDER BY t.tablename;
    `;

    let dbTables: Array<{ tablename: string; rls_enabled: boolean }> = [];
    try {
      const { data, error } = await admin.rpc('exec_sql', { sql: tablesSql }).single();
      if (!error && data) {
        try {
          dbTables = typeof data === 'string' ? JSON.parse(data) : data;
        } catch {
          // ignore
        }
      }
    } catch {
      // ignore
    }

    // Fallback for tables
    if (dbTables.length === 0) {
      try {
        const resp = await fetch(`${url}/rest/v1/rpc/exec_sql`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
          body: JSON.stringify({ sql: tablesSql }),
        });
        if (resp.ok) {
          const result = await resp.json();
          dbTables = typeof result === 'string' ? JSON.parse(result) : (Array.isArray(result) ? result : []);
        }
      } catch {
        // ignore
      }
    }

    // 4. Count objects in each bucket
    const bucketCounts: Record<string, number> = {};
    if (buckets) {
      for (const bucket of buckets) {
        const { data: files } = await admin.storage.from(bucket.name).list('', { limit: 1000 });
        bucketCounts[bucket.name] = files?.length ?? 0;
      }
    }

    return NextResponse.json({
      buckets: (buckets ?? []).map((b) => ({
        id: b.id,
        name: b.name,
        public: b.public,
        created_at: b.created_at,
        file_size_limit: b.file_size_limit,
        allowed_mime_types: b.allowed_mime_types,
        fileCount: bucketCounts[b.name] ?? 0,
      })),
      bucketsError: bucketsError?.message ?? null,
      storagePolicies,
      dbTables,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
