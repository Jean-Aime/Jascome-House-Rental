'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { DeveloperShell } from '@/components/developer/developer-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { fetchUserAnalytics } from '@/queries';
import { Eye, Heart, Calendar, MessageSquare, TrendingUp, BarChart3, Percent } from 'lucide-react';

export default function DeveloperAnalyticsPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const result = await fetchUserAnalytics(user.id);
      setData(result);
      setLoading(false);
    })();
  }, [user]);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const viewsByMonth = data?.viewsByMonth ?? [];
  const maxViews = Math.max(...viewsByMonth.map((v: any) => v.views), 1);

  const stats = [
    { label: 'Total Views', value: data?.totalViews ?? 0, icon: Eye, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { label: 'Inquiries', value: data?.totalInquiries ?? 0, icon: MessageSquare, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Favorites', value: data?.totalFavorites ?? 0, icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-500/10' },
    { label: 'Appointments', value: data?.totalAppointments ?? 0, icon: Calendar, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
  ];

  return (
    <DeveloperShell title="Analytics" description="Track your portfolio performance and insights">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-5"><Skeleton className="h-11 w-11 rounded-xl" /><Skeleton className="mt-4 h-7 w-20" /><Skeleton className="mt-1 h-4 w-28" /></CardContent></Card>)
        ) : stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="shadow-soft"><CardContent className="p-5">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}><Icon className={`h-5 w-5 ${stat.color}`} /></div>
              <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{stat.value.toLocaleString()}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
            </CardContent></Card>
          );
        })}
      </div>

      <Card className="mt-6 shadow-soft">
        <CardHeader><CardTitle className="text-base">Views Over Time</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-end gap-2 h-48">{Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} className="flex-1 rounded-t-md" style={{ height: `${30 + (i * 5) % 70}%` }} />)}</div>
          ) : data && data.totalViews > 0 ? (
            <div className="flex items-end gap-2 h-48">
              {viewsByMonth.map((v: any, i: number) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="relative w-full">
                    <div className="w-full rounded-t-md bg-gradient-to-t from-purple-500 to-violet-400 transition-all hover:opacity-80" style={{ height: `${Math.max((v.views / maxViews) * 100, 2)}%` }} />
                  </div>
                  <span className="text-[10px] text-slate-400">{months[i].slice(0, 3)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <BarChart3 className="h-10 w-10 text-slate-300 dark:text-slate-700" />
              <p className="mt-3 text-sm text-slate-500">No analytics data yet.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mt-6 shadow-soft">
        <CardHeader><CardTitle className="text-base">Top Performing Properties</CardTitle></CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="p-4 flex justify-between"><Skeleton className="h-5 w-48" /><Skeleton className="h-5 w-24" /></div>)}</div>
          ) : data?.topProperties?.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.topProperties.map((p: any, i: number) => (
                <Link key={i} href={`/property/${p.slug}`} className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-600 dark:text-slate-300 shrink-0">{i + 1}</span>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{p.title}</p>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-500 shrink-0">
                    <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{p.views}</span>
                    <span className="flex items-center gap-1"><Heart className="h-3.5 w-3.5" />{p.saves}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <TrendingUp className="h-10 w-10 text-slate-300 dark:text-slate-700" />
              <p className="mt-3 text-sm text-slate-500">No property data yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </DeveloperShell>
  );
}
