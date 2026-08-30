'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AgentShell } from '@/components/agent/agent-shell';
import { PropertyCard } from '@/components/site/property-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { supabase } from '@/supabase';
import { fetchAgentProperties, fetchAgentReviews, fetchRecentMessages, fetchUpcomingAppointments } from '@/queries';
import type { Property } from '@/types';
import { Home, Eye, Heart, Users, Calendar, MessageSquare, Plus, ArrowRight, Inbox, Star, TrendingUp, Phone, Mail } from 'lucide-react';

interface AgentStats {
  totalListings: number;
  totalViews: number;
  totalInquiries: number;
  pendingAppointments: number;
  unreadMessages: number;
  avgRating: number;
  totalReviews: number;
}

export default function AgentDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AgentStats | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const [props, msgData, aptData, revData] = await Promise.all([
        fetchAgentProperties(user.id),
        fetchRecentMessages(user.id, 5),
        fetchUpcomingAppointments(user.id, 5),
        fetchAgentReviews(user.id),
      ]);
      if (cancelled) return;

      const totalViews = props.reduce((sum, p) => sum + (Number(p.views) || 0), 0);
      const avgRating = revData.length > 0
        ? revData.reduce((sum: number, r: any) => sum + (r.rating ?? 0), 0) / revData.length
        : 0;

      setStats({
        totalListings: props.length,
        totalViews,
        totalInquiries: 0, // Would come from an agent-specific inquiry query
        pendingAppointments: aptData.length,
        unreadMessages: 0,
        avgRating: Math.round(avgRating * 10) / 10,
        totalReviews: revData.length,
      });
      setProperties(props.slice(0, 3));
      setMessages(msgData as any[]);
      setAppointments(aptData as any[]);
      setReviews(revData.slice(0, 3));
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  const displayName = user?.user_metadata?.full_name ?? user?.email?.split('@')[0] ?? 'Agent';

  const statCards = [
    { label: 'My Listings', value: stats?.totalListings ?? 0, icon: Home, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { label: 'Total Views', value: stats?.totalViews ?? 0, icon: Eye, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Avg. Rating', value: stats?.avgRating ? `${stats.avgRating} ★` : '—', icon: Star, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
    { label: 'Reviews', value: stats?.totalReviews ?? 0, icon: Users, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-500/10' },
    { label: 'Appointments', value: stats?.pendingAppointments ?? 0, icon: Calendar, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-500/10' },
    { label: 'Messages', value: messages.length, icon: MessageSquare, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-500/10' },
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

  return (
    <AgentShell title="Agent Overview" description={`Welcome back, ${displayName}! Here's your agency performance.`} action={<Button className="hidden sm:flex" asChild><Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />New Listing</Link></Button>}>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="shadow-soft"><CardContent className="p-5"><Skeleton className="h-11 w-11 rounded-xl" /><Skeleton className="mt-4 h-7 w-20" /><Skeleton className="mt-1 h-4 w-28" /></CardContent></Card>
            ))
          : statCards.map((stat) => { const Icon = stat.icon; return (
              <Card key={stat.label} className="shadow-soft">
                <CardContent className="p-5">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}><Icon className={`h-5 w-5 ${stat.color}`} /></div>
                  <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
                </CardContent>
              </Card>
            ); })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Reviews */}
        <Card className="lg:col-span-2 shadow-soft">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Star className="h-4 w-4 text-amber-500" />Recent Reviews</CardTitle></CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="p-4"><Skeleton className="h-4 w-48" /><Skeleton className="mt-2 h-3 w-full" /></div>)}</div>
            ) : reviews.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {reviews.map((review: any) => (
                  <div key={review.id} className="p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">{review.profiles?.full_name ?? 'User'}</span>
                      <span className="text-xs text-amber-500">{'★'.repeat(review.rating)}</span>
                    </div>
                    {review.title && <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{review.title}</p>}
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{review.content}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Star className="h-10 w-10 text-slate-300 dark:text-slate-700" />
                <p className="mt-3 text-sm text-slate-500">No reviews yet. Complete transactions to earn reviews.</p>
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
                <Link key={msg.id} href="/agent/messages" className="flex items-start gap-3 rounded-xl p-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-500/20 text-sm font-semibold text-blue-600">{msg.otherUserName?.[0]?.toUpperCase() ?? '?'}</div>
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

      {/* Listings + Appointments */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">My Listings</CardTitle><Button variant="ghost" size="sm" asChild><Link href="/agent/listings">View All</Link></Button></CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-4 space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}</div>
            ) : properties.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {properties.map((p) => (
                  <Link key={p.id} href={`/property/${p.slug}`} className="flex items-center gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="h-14 w-14 rounded-xl bg-slate-200 dark:bg-slate-700 shrink-0 overflow-hidden">
                      {p.images?.[0]?.url && <img src={p.images[0].url} alt={p.title} className="h-full w-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{p.title}</p>
                      <p className="text-xs text-slate-500">{p.district} · {(Number(p.price) / 1000).toFixed(0)}K {p.currency}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-400"><Eye className="h-3.5 w-3.5" />{p.views}</div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Home className="h-10 w-10 text-slate-300 dark:text-slate-700" />
                <p className="mt-3 text-sm text-slate-500">No listings yet. Create your first listing to get started.</p>
                <Button className="mt-4" size="sm" asChild><Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />New Listing</Link></Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Calendar className="h-4 w-4 text-amber-500" />Upcoming Appointments</CardTitle></CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="p-4"><Skeleton className="h-4 w-48" /><Skeleton className="mt-2 h-3 w-32" /></div>)}</div>
            ) : appointments.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {appointments.map((apt: any) => (
                  <div key={apt.id} className="p-4">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{apt.properties?.title ?? 'Property'}</p>
                    <p className="text-xs text-slate-500 mt-1">{apt.date} at {apt.time}</p>
                    <Badge variant={apt.status === 'confirmed' ? 'default' : 'secondary'} className="mt-2">{apt.status}</Badge>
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
    </AgentShell>
  );
}
