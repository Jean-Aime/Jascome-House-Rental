'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { PropertyCard } from '@/components/site/property-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { fetchUserStats, fetchRecentMessages, fetchUpcomingAppointments, fetchUserProperties } from '@/queries';
import type { Property } from '@/types';
import { Home, Eye, Heart, Calendar, MessageSquare, Plus, ArrowRight, Inbox } from 'lucide-react';

interface Stats {
  totalProperties: number;
  activeListings: number;
  totalViews: number;
  totalFavorites: number;
  upcomingAppointments: number;
  unreadMessages: number;
  properties: Array<{ id: string; views: number; created_at: string }>;
}

interface RecentMessage {
  id: string;
  otherUserName: string;
  otherUserAvatar: string;
  last_message: string;
  last_message_at: string;
  read: boolean;
}

interface UpcomingAppointment {
  id: string;
  date: string;
  time: string;
  status: string;
  properties: { title: string; slug: string } | null;
}

export default function DashboardPage() {
  const { user, role } = useAuth();
  const router = useRouter();

  // Safety redirect: if an admin/agent/developer lands here, send them to their dedicated panel
  useEffect(() => {
    if (!user || role === null) return; // wait for role to load
    const panelMap: Record<string, string> = { admin: '/admin', agent: '/agent', developer: '/developer' };
    if (panelMap[role]) router.replace(panelMap[role]);
  }, [user, role, router]);

  const [stats, setStats] = useState<Stats | null>(null);
  const [messages, setMessages] = useState<RecentMessage[]>([]);
  const [appointments, setAppointments] = useState<UpcomingAppointment[]>([]);
  const [recentProperties, setRecentProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const [statsData, msgData, aptData, propData] = await Promise.all([
        fetchUserStats(user.id),
        fetchRecentMessages(user.id, 5),
        fetchUpcomingAppointments(user.id, 5),
        fetchUserProperties(user.id),
      ]);
      if (cancelled) return;
      setStats(statsData);
      setMessages(msgData as unknown as RecentMessage[]);
      setAppointments(aptData as unknown as UpcomingAppointment[]);
      setRecentProperties(propData.slice(0, 3));
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  const displayName = user?.user_metadata?.full_name ?? user?.email?.split('@')[0] ?? 'there';

  const statCards = [
    { label: 'Total Properties', value: stats?.totalProperties ?? 0, icon: Home, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { label: 'Total Views', value: stats?.totalViews ?? 0, icon: Eye, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Saved by Users', value: stats?.totalFavorites ?? 0, icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-500/10' },
    { label: 'Appointments', value: stats?.upcomingAppointments ?? 0, icon: Calendar, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
  ];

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

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <DashboardShell title="Dashboard Overview" description={`Welcome back, ${displayName}! Here's what's happening with your properties.`} action={<Button className="hidden sm:flex" asChild><Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />New Listing</Link></Button>}>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="shadow-soft"><CardContent className="p-5"><div className="flex items-start justify-between"><Skeleton className="h-11 w-11 rounded-xl" /><Skeleton className="h-3 w-16" /></div><Skeleton className="mt-4 h-7 w-20" /><Skeleton className="mt-1 h-4 w-28" /></CardContent></Card>
            ))
          : statCards.map((stat) => { const Icon = stat.icon; return (
              <Card key={stat.label} className="shadow-soft">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}><Icon className={`h-5 w-5 ${stat.color}`} /></div>
                  </div>
                  <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{stat.value.toLocaleString()}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
                </CardContent>
              </Card>
            ); })}
      </div>

      {/* Views Chart + Recent Messages */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-soft">
          <CardHeader><CardTitle className="text-base">Property Views Over Time</CardTitle></CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-end gap-2 h-48">
                {Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} className="flex-1 rounded-t-md" style={{ height: `${30 + (i * 5) % 70}%` }} />)}
              </div>
            ) : stats && stats.totalViews > 0 ? (
              <ViewsChart properties={stats.properties} />
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <Eye className="h-10 w-10 text-slate-300 dark:text-slate-700" />
                <p className="mt-3 text-sm text-slate-500">No views data yet. Once your properties start getting views, you&apos;ll see a chart here.</p>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><MessageSquare className="h-4 w-4 text-accent" />Recent Messages</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <div key={i} className="flex items-start gap-3 p-2"><Skeleton className="h-9 w-9 rounded-full" /><div className="flex-1 space-y-1"><Skeleton className="h-3 w-20" /><Skeleton className="h-2 w-full" /></div></div>)
            ) : messages.length > 0 ? (
              messages.map((msg) => (
                <Link key={msg.id} href="/dashboard/messages" className="flex items-start gap-3 rounded-xl p-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <Avatar className="h-9 w-9 shrink-0">
                    {msg.otherUserAvatar ? <AvatarImage src={msg.otherUserAvatar} alt={msg.otherUserName} /> : null}
                    <AvatarFallback>{msg.otherUserName[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{msg.otherUserName}</p>
                      <span className="text-xs text-slate-400 shrink-0">{formatTimeAgo(msg.last_message_at)}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{msg.last_message || 'No messages yet'}</p>
                  </div>
                  {!msg.read && <span className="h-2 w-2 rounded-full bg-accent shrink-0 mt-2" />}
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

      {/* Upcoming Appointments */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Upcoming Appointments</h2>
          <Button variant="ghost" size="sm" asChild><Link href="/dashboard/appointments">View All</Link></Button>
        </div>
        <Card className="shadow-soft">
          <CardContent className="p-0">
            {loading ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {Array.from({ length: 3 }).map((_, i) => <div key={i} className="flex items-center gap-4 p-4"><Skeleton className="h-10 w-10 rounded-xl" /><div className="flex-1 space-y-1"><Skeleton className="h-3 w-48" /><Skeleton className="h-2 w-32" /></div><Skeleton className="h-6 w-20" /></div>)}
              </div>
            ) : appointments.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {appointments.map((apt) => (
                  <div key={apt.id} className="flex items-center justify-between gap-4 p-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0"><Calendar className="h-5 w-5 text-slate-500" /></div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{apt.properties?.title ?? 'Property'}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{formatDate(apt.date)} at {apt.time}</p>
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

      {/* Recent Listings */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">My Recent Listings</h2>
          <Button variant="ghost" size="sm" asChild><Link href="/dashboard/properties">View All</Link></Button>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft overflow-hidden"><Skeleton className="h-48 w-full" /><CardContent className="p-4 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /><Skeleton className="h-3 w-1/3" /></CardContent></Card>)}
          </div>
        ) : recentProperties.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentProperties.map((property) => <PropertyCard key={property.id} property={property} />)}
          </div>
        ) : (
          <Card className="shadow-soft">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Home className="h-12 w-12 text-slate-300 dark:text-slate-700" />
              <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No properties yet</p>
              <p className="mt-1 text-sm text-slate-500">Create your first listing to get started.</p>
              <Button className="mt-6" asChild><Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />Create Listing<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}

function ViewsChart({ properties }: { properties: Array<{ id: string; views: number; created_at: string }> }) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const monthlyViews = Array.from({ length: 12 }, () => 0);

  properties.forEach((p) => {
    const date = new Date(p.created_at);
    if (date.getFullYear() === now.getFullYear()) {
      monthlyViews[date.getMonth()] += Number(p.views) || 0;
    }
  });

  const maxViews = Math.max(...monthlyViews, 1);

  return (
    <div className="flex items-end gap-2 h-48">
      {monthlyViews.map((views, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full rounded-t-md bg-gradient-to-t from-emerald-500 to-teal-400 transition-all hover:opacity-80" style={{ height: `${Math.max((views / maxViews) * 100, 2)}%` }} title={`${views} views`} />
          <span className="text-[10px] text-slate-400">{months[i]}</span>
        </div>
      ))}
    </div>
  );
}
