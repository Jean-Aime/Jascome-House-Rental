'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Database, Shield, RefreshCw, HardDrive, CheckCircle2, XCircle, AlertTriangle, Wrench } from 'lucide-react';

interface Bucket {
  id: string;
  name: string;
  public: boolean;
  created_at: string | null;
  file_size_limit: number | null;
  allowed_mime_types: string[] | null;
  fileCount: number;
}

interface StoragePolicy {
  policyname: string;
  tablename: string;
  permissive: string;
  roles: string[];
  cmd: string;
  qual: string | null;
  with_check: string | null;
}

interface DbTable {
  tablename: string;
  rls_enabled: boolean;
}

interface StorageStatus {
  buckets: Bucket[];
  bucketsError: string | null;
  storagePolicies: StoragePolicy[];
  dbTables: DbTable[];
}

const CMD_LABELS: Record<string, string> = {
  SELECT: 'Read',
  INSERT: 'Insert',
  UPDATE: 'Update',
  DELETE: 'Delete',
  ALL: 'All',
  TRUNCATE: 'Truncate',
  REFERENCES: 'References',
};

const CMD_COLORS: Record<string, string> = {
  SELECT: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
  INSERT: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
  UPDATE: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  DELETE: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400',
  ALL: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400',
};

export default function AdminStoragePage() {
  const [data, setData] = useState<StorageStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fixResult, setFixResult] = useState<string | null>(null);
  const [fixing, setFixing] = useState(false);
  const [sql, setSql] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/storage-status');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch');
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const expectedBuckets = ['property-images', 'documents'];
  const expectedRlsTables = [
    'profiles', 'agents', 'developers', 'properties', 'property_images',
    'favorites', 'messages', 'message_replies', 'appointments', 'notifications',
    'documents', 'blog_posts', 'testimonials', 'faqs', 'property_analytics', 'inquiries',
    'contacts', 'site_settings', 'reviews', 'property_inquiries', 'subscriptions',
  ];

  // Group policies by table
  const policiesByTable: Record<string, StoragePolicy[]> = {};
  if (data?.storagePolicies) {
    for (const p of data.storagePolicies) {
      const key = p.tablename;
      if (!policiesByTable[key]) policiesByTable[key] = [];
      policiesByTable[key].push(p);
    }
  }

  // RLS status map
  const rlsMap = new Map<string, boolean>();
  if (data?.dbTables) {
    for (const t of data.dbTables) {
      rlsMap.set(t.tablename, t.rls_enabled);
    }
  }

  return (
    <AdminShell title="Storage & RLS" description="View storage bucket status and Row Level Security policies">
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Inspect storage buckets, object counts, storage policies, and database RLS status.
        </p>
        <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
          <RefreshCw className={`mr-1.5 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <Card className="mb-6 border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-500/10">
          <CardContent className="flex items-center gap-3 p-4">
            <XCircle className="h-5 w-5 text-rose-500 shrink-0" />
            <p className="text-sm text-rose-700 dark:text-rose-400">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* ── Fix Upload Error Banner ── */}
      {!loading && data && (data.storagePolicies.length === 0 || data.bucketsError) && (
        <Card className="mb-6 border-rose-200 bg-gradient-to-r from-rose-50 to-amber-50 dark:from-rose-500/10 dark:to-amber-500/10 dark:border-rose-800">
          <CardContent className="p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 dark:bg-rose-500/20">
                  <Wrench className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-rose-800 dark:text-rose-300">
                    {data.storagePolicies.length === 0 ? 'Upload Blocked — Storage RLS Policies Missing' : 'Storage Issue Detected'}
                  </h3>
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {data.storagePolicies.length === 0
                      ? 'The storage INSERT policy does not exist. Authenticated users cannot upload files until this is fixed. Click "Fix Now" to initialize buckets and get the SQL to paste in Supabase SQL Editor.'
                      : 'There may be an issue with storage configuration.'}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button
                  size="sm"
                  className="bg-rose-600 hover:bg-rose-700 text-white"
                  disabled={fixing}
                  onClick={async () => {
                    setFixing(true);
                    setFixResult(null);
                    try {
                      const res = await fetch('/api/admin/init-storage', { method: 'POST' });
                      const json = await res.json();
                      setFixResult(json.message);
                      if (json.sql) setSql(json.sql);
                      fetchData();
                    } catch (err) {
                      setFixResult(err instanceof Error ? err.message : 'Failed');
                    } finally {
                      setFixing(false);
                    }
                  }}
                >
                  {fixing ? 'Fixing...' : 'Fix Now'}
                </Button>
              </div>
            </div>
            {fixResult && (
              <div className="mt-3 rounded-lg bg-white/80 dark:bg-slate-900/80 p-3">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">{fixResult}</p>
                {sql && (
                  <div className="mt-2">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      If uploads still fail, copy and run this SQL in your Supabase SQL Editor:
                    </p>
                    <pre className="max-h-48 overflow-auto rounded bg-slate-900 text-green-400 p-3 text-[11px] font-mono whitespace-pre-wrap">
                      {sql}
                    </pre>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2"
                      onClick={() => { navigator.clipboard.writeText(sql); }}
                    >
                      Copy SQL to Clipboard
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="buckets">
        <TabsList className="mb-4">
          <TabsTrigger value="buckets">
            <HardDrive className="mr-1.5 h-4 w-4" />
            Storage Buckets
          </TabsTrigger>
          <TabsTrigger value="policies">
            <Shield className="mr-1.5 h-4 w-4" />
            Storage Policies
          </TabsTrigger>
          <TabsTrigger value="rls">
            <Database className="mr-1.5 h-4 w-4" />
            DB RLS Status
          </TabsTrigger>
        </TabsList>

        {/* ── Storage Buckets Tab ── */}
        <TabsContent value="buckets">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i} className="shadow-soft">
                    <CardContent className="p-5">
                      <Skeleton className="h-6 w-40" />
                      <Skeleton className="mt-3 h-4 w-24" />
                      <Skeleton className="mt-2 h-4 w-32" />
                    </CardContent>
                  </Card>
                ))
              : data?.buckets.map((bucket) => {
                  const isExpected = expectedBuckets.includes(bucket.id);
                  return (
                    <Card key={bucket.id} className="shadow-soft">
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                              {bucket.name}
                            </h3>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              ID: {bucket.id}
                            </p>
                          </div>
                          <Badge variant={bucket.public ? 'default' : 'secondary'}>
                            {bucket.public ? 'Public' : 'Private'}
                          </Badge>
                        </div>
                        <div className="mt-4 space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500 dark:text-slate-400">Files</span>
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {bucket.fileCount.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500 dark:text-slate-400">Size Limit</span>
                            <span className="text-slate-700 dark:text-slate-300">
                              {bucket.file_size_limit
                                ? `${(bucket.file_size_limit / 1024 / 1024).toFixed(0)} MB`
                                : 'Unlimited'}
                            </span>
                          </div>
                          {bucket.allowed_mime_types && bucket.allowed_mime_types.length > 0 && (
                            <div className="flex items-start justify-between text-sm">
                              <span className="text-slate-500 dark:text-slate-400 shrink-0">MIME Types</span>
                              <div className="flex flex-wrap justify-end gap-1">
                                {bucket.allowed_mime_types.map((t) => (
                                  <Badge key={t} variant="outline" className="text-[10px]">
                                    {t.split('/')[1]}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {bucket.created_at && (
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-slate-500 dark:text-slate-400">Created</span>
                              <span className="text-xs text-slate-600 dark:text-slate-300">
                                {new Date(bucket.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                          {isExpected ? (
                            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Expected bucket ✓
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Not in expected schema
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}

            {/* Show missing expected buckets */}
            {!loading &&
              expectedBuckets
                .filter((id) => !data?.buckets.some((b) => b.id === id))
                .map((id) => (
                  <Card key={id} className="shadow-soft border-dashed border-rose-300 dark:border-rose-700">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3">
                        <XCircle className="h-5 w-5 text-rose-500 shrink-0" />
                        <div>
                          <h3 className="font-display text-base font-bold text-rose-700 dark:text-rose-400">
                            {id}
                          </h3>
                          <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">
                            Missing — bucket does not exist
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-3"
                        onClick={async () => {
                          await fetch('/api/admin/init-storage', { method: 'POST' });
                          fetchData();
                        }}
                      >
                        Initialize Storage
                      </Button>
                    </CardContent>
                  </Card>
                ))}

            {!loading && data?.bucketsError && (
              <Card className="sm:col-span-2 lg:col-span-3 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-500/10">
                <CardContent className="flex items-center gap-3 p-4">
                  <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                      Storage API Error
                    </p>
                    <p className="text-xs text-amber-600 dark:text-amber-500">{data.bucketsError}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* ── Storage Policies Tab ── */}
        <TabsContent value="policies">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-base">
                Storage Object Policies
                <Badge variant="secondary" className="ml-2">
                  {data?.storagePolicies.length ?? 0}
                </Badge>
              </CardTitle>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                RLS policies on <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">storage.objects</code>
              </p>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 p-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="py-3">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="mt-2 h-3 w-32" />
                    </div>
                  ))}
                </div>
              ) : data?.storagePolicies && data.storagePolicies.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Policy Name</TableHead>
                      <TableHead>Bucket</TableHead>
                      <TableHead>Operation</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="hidden lg:table-cell">Condition (USING)</TableHead>
                      <TableHead className="hidden lg:table-cell">Check (WITH CHECK)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.storagePolicies.map((p) => (
                      <TableRow key={p.policyname}>
                        <TableCell className="font-mono text-xs font-medium">{p.policyname}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{p.tablename}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={CMD_COLORS[p.cmd] ?? ''}>
                            {CMD_LABELS[p.cmd] ?? p.cmd}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {p.roles.map((r) => (
                              <Badge key={r} variant="secondary" className="text-[10px]">
                                {r}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell max-w-[250px] truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {p.qual ?? '—'}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell max-w-[250px] truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {p.with_check ?? '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="p-8 text-center text-sm text-slate-400">
                  No storage policies found. Run the init-storage endpoint or migration to create them.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── DB RLS Status Tab ── */}
        <TabsContent value="rls">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-base">
                Database Tables — RLS Status
                <Badge variant="secondary" className="ml-2">
                  {data?.dbTables.length ?? 0}
                </Badge>
              </CardTitle>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                All public schema tables and whether Row Level Security is enabled.
              </p>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 p-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="py-3">
                      <Skeleton className="h-4 w-40" />
                    </div>
                  ))}
                </div>
              ) : data?.dbTables && data.dbTables.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Table Name</TableHead>
                      <TableHead>RLS</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.dbTables.map((t) => (
                      <TableRow key={t.tablename}>
                        <TableCell className="font-mono text-sm font-medium">{t.tablename}</TableCell>
                        <TableCell>
                          <Badge variant={t.rls_enabled ? 'default' : 'destructive'}>
                            {t.rls_enabled ? 'Enabled' : 'Disabled'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {t.rls_enabled ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-500" />
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="p-8 text-center text-sm text-slate-400">
                  Could not load table information. Ensure exec_sql RPC is available.
                </div>
              )}

              {/* Show expected tables that are missing */}
              {!loading && data?.dbTables && (
                (() => {
                  const missing = expectedRlsTables.filter(
                    (t) => !data.dbTables.some((db) => db.tablename === t),
                  );
                  if (missing.length === 0) return null;
                  return (
                    <div className="border-t border-slate-100 dark:border-slate-800 p-4">
                      <p className="mb-2 text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Missing Expected Tables ({missing.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {missing.map((t) => (
                          <Badge key={t} variant="outline" className="border-amber-300 text-amber-600 dark:border-amber-700 dark:text-amber-400">
                            {t}
                          </Badge>
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        These tables should exist from migrations. Run the setup-database.sql or check migration status.
                      </p>
                    </div>
                  );
                })()
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AdminShell>
  );
}
