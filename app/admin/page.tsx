'use client';

import { useState, useEffect } from 'react';
import { AdminShell } from '@/Frontend/components/admin/admin-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Badge } from '@/Frontend/components/ui/badge';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { fetchAdminStats, fetchAdminVerifications, fetchAdminUsers } from '@/Backend/queries';
import { Users, Home, Building2, ShieldCheck, TrendingUp, FileText, UserCheck, ArrowUpRight } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState<{ totalUsers: number; totalProperties: number; totalAgents: number; totalDevelopers: number; pendingDocuments: number; pendingVerifications: number } | null>(null);
  const [recentUsers, setRecentUsers] = useState<Array<{ id: string; full_name: string; email: string; role: string; created_at: string; verification_status: string }>>([]);
  const [pendingVerifs, setPendingVerifs] = useState<Array<{ id: string; full_name: string; email: string; role: string; verification_submitted_at: string | null }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [s, users, verifs] = await Promise.all([
        fetchAdminStats(),
        fetchAdminUsers(undefined, undefined),
        fetchAdminVerifications(),
      ]);
      setStats(s);
      setRecentUsers((users as Array<{ id: string; full_name: string; email: string; role: string; created_at: string; verification_status: string }>).slice(0, 5));
      setPendingVerifs(verifs.profiles.slice(0, 5) as Array<{ id: string; full_name: string; email: string; role: string; verification_submitted_at: string | null }>);
      setLoading(false);
    })();
  }, []);

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { label: 'Properties', value: stats?.totalProperties ?? 0, icon: Home, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Agents', value: stats?.totalAgents ?? 0, icon: Building2, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
    { label: 'Developers', value: stats?.totalDevelopers ?? 0, icon: Building2, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-500/10' },
    { label: 'Pending Docs', value: stats?.pendingDocuments ?? 0, icon: FileText, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-500/10' },
    { label: 'Pending Verifications', value: stats?.pendingVerifications ?? 0, icon: ShieldCheck, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-500/10' },
  ];

  return (
    <AdminShell title="Dashboard" description="Platform overview and key metrics">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-4"><Skeleton className="h-10 w-10 rounded-xl" /><Skeleton className="mt-3 h-7 w-16" /><Skeleton className="mt-1 h-3 w-24" /></CardContent></Card>)
          : statCards.map((stat) => { const Icon = stat.icon; return (
              <Card key={stat.label} className="shadow-soft">
                <CardContent className="p-4">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg}`}><Icon className={`h-5 w-5 ${stat.color}`} /></div>
                  <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{stat.value.toLocaleString()}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
                </CardContent>
              </Card>
            );})}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base">Recent Users</CardTitle></CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="p-4"><Skeleton className="h-4 w-32" /><Skeleton className="mt-2 h-3 w-48" /></div>)}</div>
            ) : recentUsers.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentUsers.map((u) => (
                  <div key={u.id} className="flex items-center justify-between p-4">
                    <div><p className="text-sm font-semibold text-slate-900 dark:text-white">{u.full_name}</p><p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p></div>
                    <Badge variant="secondary" className="capitalize">{u.role}</Badge>
                  </div>
                ))}
              </div>
            ) : <p className="p-6 text-sm text-slate-400 text-center">No users yet.</p>}
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">Pending Verifications</CardTitle>{pendingVerifs.length > 0 && <Badge className="bg-amber-500">{pendingVerifs.length}</Badge>}</CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="p-4"><Skeleton className="h-4 w-32" /><Skeleton className="mt-2 h-3 w-24" /></div>)}</div>
            ) : pendingVerifs.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingVerifs.map((v) => (
                  <div key={v.id} className="flex items-center justify-between p-4">
                    <div><p className="text-sm font-semibold text-slate-900 dark:text-white">{v.full_name}</p><p className="text-xs text-slate-500 dark:text-slate-400">{v.email}</p></div>
                    <Badge variant="secondary" className="bg-amber-100 text-amber-700">Pending</Badge>
                  </div>
                ))}
              </div>
            ) : <p className="p-6 text-sm text-slate-400 text-center">No pending verifications.</p>}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
