'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/Frontend/components/dashboard/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { Badge } from '@/Frontend/components/ui/badge';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { fetchUserAnalytics } from '@/Backend/queries';
import { Eye, Heart, MessageSquare, Calendar, TrendingUp, BarChart3, ArrowUpRight, ArrowDownRight, Percent, Clock } from 'lucide-react';

interface AnalyticsData {
  totalViews: number;
  totalInquiries: number;
  totalFavorites: number;
  totalAppointments: number;
  topProperties: Array<{ title: string; slug: string; views: number; saves: number }>;
  viewsByMonth: Array<{ month: string; views: number }>;
  favoritesCount: number;
  inquiries: Array<{ id: string; created_at: string }>;
}

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const result = await fetchUserAnalytics(user.id);
      setData(result as AnalyticsData);
      setLoading(false);
    })();
  }, [user]);

  // Calculate derived metrics
  const currentMonth = new Date().getMonth();
  const viewsByMonth = data?.viewsByMonth ?? [];
  const thisMonthViews = viewsByMonth[currentMonth]?.views ?? 0;
  const lastMonthViews = viewsByMonth[currentMonth - 1]?.views ?? viewsByMonth[11]?.views ?? 0;
  const viewsChange = lastMonthViews > 0 ? ((thisMonthViews - lastMonthViews) / lastMonthViews) * 100 : thisMonthViews > 0 ? 100 : 0;

  const conversionRate = data && data.totalViews > 0
    ? ((data.totalInquiries / data.totalViews) * 100)
    : 0;

  const saveRate = data && data.totalViews > 0
    ? ((data.totalFavorites / data.totalViews) * 100)
    : 0;

  const avgViewsPerListing = data && data.topProperties.length > 0
    ? Math.round(data.totalViews / data.topProperties.length)
    : 0;

  const maxViews = Math.max(...viewsByMonth.map((v) => v.views), 1);

  // Recent inquiries (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentInquiries = data?.inquiries?.filter((i) => new Date(i.created_at) >= thirtyDaysAgo).length ?? 0;

  const stats = [
    { label: 'Total Views', value: data?.totalViews ?? 0, icon: Eye, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10', change: viewsChange },
    { label: 'Inquiries', value: data?.totalInquiries ?? 0, icon: MessageSquare, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Favorites', value: data?.totalFavorites ?? 0, icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-500/10' },
    { label: 'Appointments', value: data?.totalAppointments ?? 0, icon: Calendar, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
  ];

  return (
    <DashboardShell title="Analytics" description="Track your performance and property insights">
      {/* Primary Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="shadow-soft"><CardContent className="p-5">
                <Skeleton className="h-11 w-11 rounded-xl" />
                <Skeleton className="mt-4 h-7 w-20" />
                <Skeleton className="mt-1 h-4 w-28" />
              </CardContent></Card>
            ))
          : stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} className="shadow-soft">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}>
                        <Icon className={`h-5 w-5 ${stat.color}`} />
                      </div>
                      {'change' in stat && stat.change !== undefined && (
                        <div className={`flex items-center gap-0.5 text-xs font-semibold ${stat.change >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                          {stat.change >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                          {Math.abs(stat.change).toFixed(0)}%
                        </div>
                      )}
                    </div>
                    <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{stat.value.toLocaleString()}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
                  </CardContent>
                </Card>
              );
            })}
      </div>

      {/* Conversion Metrics */}
      {!loading && data && data.totalViews > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mt-6">
          <Card className="shadow-soft">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10">
                  <Percent className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{conversionRate.toFixed(1)}%</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Inquiry Conversion Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-500/10">
                  <Heart className="h-5 w-5 text-rose-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{saveRate.toFixed(1)}%</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Save Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                  <Eye className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{avgViewsPerListing.toLocaleString()}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Avg. Views per Listing</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Views Chart */}
      <Card className="mt-6 shadow-soft">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Views Over Time</CardTitle>
            {recentInquiries > 0 && (
              <Badge variant="secondary" className="text-xs">
                <Clock className="mr-1 h-3 w-3" />{recentInquiries} inquiries (30d)
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-end gap-2 h-48">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="flex-1 rounded-t-md" style={{ height: `${30 + (i * 5) % 70}%` }} />
              ))}
            </div>
          ) : data && data.totalViews > 0 ? (
            <div className="flex items-end gap-2 h-48">
              {viewsByMonth.map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="relative w-full">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-blue-500 to-cyan-400 transition-all hover:opacity-80"
                      style={{ height: `${Math.max((v.views / maxViews) * 100, 2)}%` }}
                      title={`${v.views} views`}
                    />
                    {/* Tooltip on hover */}
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block">
                      <div className="bg-slate-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">{v.views}</div>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400">{v.month.slice(0, 3)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <BarChart3 className="h-10 w-10 text-slate-300 dark:text-slate-700" />
              <p className="mt-3 text-sm text-slate-500">No analytics data yet. Once your properties start getting views, you&apos;ll see charts here.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Performing Properties */}
      <Card className="mt-6 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">Top Performing Properties</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4">
                  <Skeleton className="h-5 w-48" /><Skeleton className="h-5 w-24" />
                </div>
              ))}
            </div>
          ) : data && data.topProperties.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.topProperties.map((p, i) => {
                const propertyConversion = p.views > 0 ? ((p.saves / p.views) * 100) : 0;
                return (
                  <Link key={i} href={`/property/${p.slug}`} className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-600 dark:text-slate-300 shrink-0">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{p.title}</p>
                        <p className="text-xs text-slate-400">{propertyConversion.toFixed(1)}% save rate</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm shrink-0">
                      <span className="text-slate-500 dark:text-slate-400">
                        <Eye className="inline h-3.5 w-3.5 mr-1" />{p.views}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        <Heart className="inline h-3.5 w-3.5 mr-1" />{p.saves}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <TrendingUp className="h-10 w-10 text-slate-300 dark:text-slate-700" />
              <p className="mt-3 text-sm text-slate-500">No property data yet. Create listings to see performance metrics.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
