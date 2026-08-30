'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DeveloperShell } from '@/components/developer/developer-shell';
import { PropertyCard } from '@/components/site/property-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { fetchDeveloperProperties, fetchRecentMessages, fetchUpcomingAppointments } from '@/queries';
import type { Property } from '@/types';
import { Home, Eye, Building2, Users, Calendar, MessageSquare, Plus, ArrowRight, Inbox, TrendingUp, DollarSign, BarChart3 } from 'lucide-react';

interface DeveloperStats {
  totalProperties: number;
  totalViews: number;
  totalInquiries: number;
  pendingAppointments: number;
  unreadMessages: number;
}

export default function DeveloperDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DeveloperStats | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const [props, msgData, aptData] = await Promise.all([
        fetchDeveloperProperties(user.id),
        fetchRecentMessages(user.id, 5),
        fetchUpcomingAppointments(user.id, 5),
      ]);
      if (cancelled) return;

      const totalViews = props.reduce((sum, p) => sum + (Number(p.views) || 0), 0);
      setStats({
        totalProperties: props.length,
        totalViews,
        totalInquiries: 0,
        pendingAppointments: aptData.length,
        unreadMessages: 0,
      });
      setProperties(props.slice(0, 4));
      setMessages(msgData as any[]);
      setAppointments(aptData as any[]);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  const displayName = user?.user_metadata?.full_name ?? user?.email?.split('@')[0] ?? 'Developer';

  const statCards = [
    { label: 'Total Properties', value: stats?.totalProperties ?? 0, icon: Home, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-500/10' },
    { label: 'Total Views', value: stats?.totalViews ?? 0, icon: Eye, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Appointments', value: stats?.pendingAppointments ?? 0, icon: Calendar, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
    { label: 'Messages', value: messages.length, icon: MessageSquare, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
  ];

  // Group properties by status
  const propertiesForSale = properties.filter((p) => p.status === 'for-sale');
  const propertiesForRent = properties.filter((p) => p.status === 'for-rent');

  const formatTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  return (
    <DeveloperShell title="Developer Overview" description={`Welcome back, ${displayName}! Here's your project performance.`} action={<Button className="hidden sm:flex" asChild><Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />New Listing</Link></Button>}>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="shadow-soft"><CardContent className="p-5"><Skeleton className="h-11 w-11 rounded-xl" /><Skeleton className="mt-4 h-7 w-20" /><Skeleton className="mt-1 h-4 w-28" /></CardContent></Card>
            ))
          : statCards.map((stat) => { const Icon = stat.icon; return (
              <Card key={stat.label} className="shadow-soft">
                <CardContent className="p-5">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}><Icon className={`h-5 w-5 ${stat.color}`} /></div>
                  <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{stat.value.toLocaleString()}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
                </CardContent>
              </Card>
            ); })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Portfolio Summary */}
        <Card className="lg:col-span-2 shadow-soft">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Building2 className="h-4 w-4 text-purple-500" />Portfolio Summary</CardTitle></CardHeader>
          <CardContent>
            {loading ? (
              <div className="grid grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-lg" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-sm text-slate-500 dark:text-slate-400">For Sale</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{propertiesForSale.length}</p>
                  <div className="mt-1 flex items-center gap-1 text-xs text-emerald-500">
                    <TrendingUp className="h-3 w-3" />
                    Active listings
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-sm text-slate-500 dark:text-slate-400">For Rent</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{propertiesForRent.length}</p>
                  <div className="mt-1 flex items-center gap-1 text-xs text-blue-500">
                    <TrendingUp className="h-3 w-3" />
                    Active rentals
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Total Views</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{(stats?.totalViews ?? 0).toLocaleString()}</p>
                  <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <Eye className="h-3 w-3" />
                    All time
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Appointments</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{stats?.pendingAppointments ?? 0}</p>
                  <div className="mt-1 flex items-center gap-1 text-xs text-amber-500">
                    <Calendar className="h-3 w-3" />
                    Upcoming
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Messages */}
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><MessageSquare className="h-4 w-4 text-blue-500" />Recent Messages</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <div key={i} className="flex items-start gap-3 p-2"><Skeleton className="h-9 w-9 rounded-full" /><div className="flex-1 space-y-1"><Skeleton className="h-3 w-20" /><Skeleton className="h-2 w-full" /></div></div>)
            ) : messages.length > 0 ? (
              messages.map((msg: any) => (
                <Link key={msg.id} href="/developer/messages" className="flex items-start gap-3 rounded-xl p-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-500/20 text-sm font-semibold text-purple-600">{msg.otherUserName?.[0]?.toUpperCase() ?? '?'}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{msg.otherUserName}</p>
                      <span className="text-xs text-slate-400 shrink-0">{formatTimeAgo(msg.last_message_at)}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{msg.last_message || 'No messages yet'}</p>
                  </div>
                </Link>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Inbox className="h-10 w-10 text-slate-300 dark:text-slate-700" />
                <p className="mt-3 text-sm text-slate-500">No messages yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Properties Grid */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Recent Properties</h2>
          <Button variant="ghost" size="sm" asChild><Link href="/developer/properties">View All</Link></Button>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <Card key={i} className="shadow-soft overflow-hidden"><Skeleton className="h-40 w-full" /><CardContent className="p-4 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></CardContent></Card>)}
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {properties.map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
        ) : (
          <Card className="shadow-soft">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Building2 className="h-12 w-12 text-slate-300 dark:text-slate-700" />
              <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No properties yet</p>
              <p className="mt-1 text-sm text-slate-500">Add your first property to start tracking performance.</p>
              <Button className="mt-6" asChild><Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />Add Property<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Upcoming Appointments */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Upcoming Appointments</h2>
          <Button variant="ghost" size="sm" asChild><Link href="/developer/appointments">View All</Link></Button>
        </div>
        <Card className="shadow-soft">
          <CardContent className="p-0">
            {loading ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {Array.from({ length: 3 }).map((_, i) => <div key={i} className="flex items-center gap-4 p-4"><Skeleton className="h-10 w-10 rounded-xl" /><div className="flex-1 space-y-1"><Skeleton className="h-3 w-48" /><Skeleton className="h-2 w-32" /></div><Skeleton className="h-6 w-20" /></div>)}
              </div>
            ) : appointments.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {(appointments as any[]).map((apt) => (
                  <div key={apt.id} className="flex items-center justify-between gap-4 p-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0"><Calendar className="h-5 w-5 text-slate-500" /></div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{apt.properties?.title ?? 'Property'}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{apt.date} at {apt.time}</p>
                      </div>
                    </div>
                    <Badge variant={apt.status === 'confirmed' ? 'default' : 'secondary'}>{apt.status}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Calendar className="h-10 w-10 text-slate-300 dark:text-slate-700" />
                <p className="mt-3 text-sm text-slate-500">No upcoming appointments.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DeveloperShell>
  );
}
