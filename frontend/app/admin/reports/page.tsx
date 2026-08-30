'use client';

import { useState, useEffect } from 'react';
import { AdminShell } from '@/Frontend/components/admin/admin-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { Badge } from '@/Frontend/components/ui/badge';
import { fetchAdminStats, fetchAdminProperties } from '@/Backend/queries';
import { formatPrice } from '@/Frontend/utils';
import { TrendingUp, Home, Users, DollarSign, BarChart3, MapPin } from 'lucide-react';

export default function AdminReportsPage() {
  const [stats, setStats] = useState<{ totalUsers: number; totalProperties: number; totalAgents: number; totalDevelopers: number; pendingDocuments: number; pendingVerifications: number } | null>(null);
  const [properties, setProperties] = useState<Array<{ id: string; title: string; price: number; currency: string; district: string; type: string; status: string; verified: boolean; created_at: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [s, p] = await Promise.all([fetchAdminStats(), fetchAdminProperties()]);
      setStats(s);
      setProperties(p as Array<typeof properties[number]>);
      setLoading(false);
    })();
  }, []);

  const totalValue = properties.reduce((sum, p) => sum + p.price, 0);
  const byDistrict = properties.reduce((acc, p) => { acc[p.district] = (acc[p.district] ?? 0) + 1; return acc; }, {} as Record<string, number>);
  const topDistricts = Object.entries(byDistrict).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const byType = properties.reduce((acc, p) => { acc[p.type] = (acc[p.type] ?? 0) + 1; return acc; }, {} as Record<string, number>);
  const verifiedCount = properties.filter((p) => p.verified).length;

  const reportCards = [
    { label: 'Total Properties', value: stats?.totalProperties ?? 0, icon: Home, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { label: 'Total Value', value: formatPrice(totalValue, 'RWF'), icon: DollarSign, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
    { label: 'Verified', value: `${verifiedCount}/${properties.length}`, icon: TrendingUp, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-500/10' },
  ];

  const maxDistrict = Math.max(...topDistricts.map((d) => d[1]), 1);

  return (
    <AdminShell title="Reports" description="Platform analytics and insights">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-4"><Skeleton className="h-10 w-10 rounded-xl" /><Skeleton className="mt-3 h-7 w-20" /><Skeleton className="mt-1 h-3 w-24" /></CardContent></Card>)
          : reportCards.map((card) => { const Icon = card.icon; return (
              <Card key={card.label} className="shadow-soft">
                <CardContent className="p-4">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.bg}`}><Icon className={`h-5 w-5 ${card.color}`} /></div>
                  <p className="mt-3 text-xl font-bold text-slate-900 dark:text-white">{card.value}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{card.label}</p>
                </CardContent>
              </Card>
            );})}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base">Properties by District</CardTitle></CardHeader>
          <CardContent>
            {loading ? <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}</div> : topDistricts.length > 0 ? (
              <div className="space-y-3">
                {topDistricts.map(([district, count]) => (
                  <div key={district} className="flex items-center gap-3">
                    <span className="text-sm text-slate-600 dark:text-slate-300 w-24 shrink-0">{district}</span>
                    <div className="flex-1 h-6 rounded-md bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full rounded-md bg-gradient-to-r from-emerald-500 to-cyan-400" style={{ width: `${(count / maxDistrict) * 100}%` }} />
                    </div>
                    <span className="text-sm font-semibold text-slate-900 dark:text-white w-8 text-right">{count}</span>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-slate-400 text-center py-6">No data available.</p>}
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base">Properties by Type</CardTitle></CardHeader>
          <CardContent>
            {loading ? <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}</div> : Object.keys(byType).length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(byType).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/50 p-3">
                    <span className="text-sm capitalize text-slate-600 dark:text-slate-300">{type}</span>
                    <Badge variant="secondary">{count}</Badge>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-slate-400 text-center py-6">No data available.</p>}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
