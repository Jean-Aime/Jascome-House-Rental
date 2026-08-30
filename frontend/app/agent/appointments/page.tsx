'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AgentShell } from '@/components/agent/agent-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { fetchAppointments, fetchIncomingAppointments, updateAppointmentStatus } from '@/queries';
import { Calendar, Clock, MapPin, CheckCircle2, XCircle, Loader2, Home } from 'lucide-react';
interface Apt { id: string; date: string; time: string; status: string; notes: string | null; properties: { title: string; slug: string; sector: string; district: string; images: Array<{ url: string }> } | null; profiles?: { full_name: string; avatar_url: string | null } | null; }
export default function AgentAppointmentsPage() {
  const { user } = useAuth(); const { toast } = useToast();
  const [myBookings, setMyBookings] = useState<Apt[]>([]); const [incoming, setIncoming] = useState<Apt[]>([]);
  const [loading, setLoading] = useState(true); const [actionId, setActionId] = useState<string | null>(null);
  useEffect(() => { if (!user) return; (async () => { setLoading(true); const [b, i] = await Promise.all([fetchAppointments(user.id), fetchIncomingAppointments(user.id)]); setMyBookings(b as Apt[]); setIncoming(i as Apt[]); setLoading(false); })(); }, [user]);
  const handleStatus = async (id: string, status: 'confirmed' | 'cancelled' | 'completed') => { setActionId(id); await updateAppointmentStatus(id, status); setActionId(null); toast({ title: `Appointment ${status}` }); setMyBookings((p) => p.map((a) => a.id === id ? { ...a, status } : a)); setIncoming((p) => p.map((a) => a.id === id ? { ...a, status } : a)); };
  const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const badge = (s: string) => s === 'confirmed' ? <Badge className="bg-emerald-500"><CheckCircle2 className="mr-1 h-3 w-3" />Confirmed</Badge> : s === 'cancelled' ? <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" />Cancelled</Badge> : s === 'completed' ? <Badge className="bg-blue-500">Completed</Badge> : <Badge variant="secondary"><Clock className="mr-1 h-3 w-3" />Pending</Badge>;
  return (
    <AgentShell title="Appointments" description="Manage property viewings and meetings">
      <Tabs defaultValue="incoming"><TabsList className="mb-6">
        <TabsTrigger value="incoming" className="gap-1.5"><Home className="h-4 w-4" />Incoming ({incoming.filter((a) => a.status === 'pending').length})</TabsTrigger>
        <TabsTrigger value="bookings" className="gap-1.5"><Calendar className="h-4 w-4" />My Bookings</TabsTrigger>
      </TabsList>
      <TabsContent value="incoming">
        {loading ? <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-5 flex items-start gap-4"><Skeleton className="h-12 w-12 rounded-xl" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-48" /><Skeleton className="h-3 w-32" /></div></CardContent></Card>)}</div>
        : incoming.length > 0 ? <div className="space-y-4">{incoming.map((apt) => (
          <Card key={apt.id} className="shadow-soft hover:shadow-elevated transition-shadow"><CardContent className="p-5"><div className="flex flex-col sm:flex-row sm:items-start gap-4">
            {apt.properties?.images?.[0]?.url && <div className="relative h-24 w-32 shrink-0 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800"><Image src={apt.properties.images[0].url} alt={apt.properties.title} fill sizes="128px" className="object-cover" /></div>}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold text-slate-900 dark:text-white truncate">{apt.properties?.title}</h3><div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><MapPin className="h-3.5 w-3.5" />{apt.properties?.sector}, {apt.properties?.district}</div></div>{badge(apt.status)}</div>
              <div className="mt-3 flex items-center gap-2"><Avatar className="h-7 w-7">{apt.profiles?.avatar_url && <AvatarImage src={apt.profiles.avatar_url} />}<AvatarFallback className="text-xs">{apt.profiles?.full_name?.[0] ?? 'U'}</AvatarFallback></Avatar><span className="text-sm font-medium text-slate-900 dark:text-white">{apt.profiles?.full_name ?? 'User'}</span><span className="text-sm text-slate-400">requested viewing</span></div>
              <div className="mt-3 flex items-center gap-4 text-sm text-slate-600"><span className="flex items-center gap-1.5"><Calendar className="h-4 w-4 text-slate-400" />{fmtDate(apt.date)}</span><span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-slate-400" />{apt.time}</span></div>
              {apt.status === 'pending' && <div className="mt-4 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                <Button size="sm" onClick={() => handleStatus(apt.id, 'confirmed')} disabled={actionId === apt.id}>{actionId === apt.id ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="mr-1 h-3.5 w-3.5" />}Confirm</Button>
                <Button size="sm" variant="outline" onClick={() => handleStatus(apt.id, 'cancelled')} disabled={actionId === apt.id}><XCircle className="mr-1 h-3.5 w-3.5" />Reject</Button>
              </div>}
            </div>
          </div></CardContent></Card>
        ))}</div>
        : <Card className="shadow-soft"><CardContent className="flex flex-col items-center justify-center py-16"><Home className="h-12 w-12 text-slate-300 dark:text-slate-700" /><p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No incoming requests</p></CardContent></Card>}
      </TabsContent>
      <TabsContent value="bookings">
        {loading ? <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-5"><Skeleton className="h-5 w-48" /></CardContent></Card>)}</div>
        : myBookings.length > 0 ? <div className="space-y-4">{myBookings.map((apt) => (
          <Card key={apt.id} className="shadow-soft"><CardContent className="p-5"><div className="flex items-center justify-between"><div className="flex items-center gap-4 min-w-0"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0"><Calendar className="h-6 w-6 text-slate-500" /></div><div className="min-w-0"><h3 className="font-semibold text-slate-900 dark:text-white truncate">{apt.properties?.title}</h3><p className="text-xs text-slate-500">{fmtDate(apt.date)} at {apt.time}</p></div></div>{badge(apt.status)}</div></CardContent></Card>
        ))}</div>
        : <Card className="shadow-soft"><CardContent className="flex flex-col items-center justify-center py-16"><Calendar className="h-12 w-12 text-slate-300 dark:text-slate-700" /><p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No bookings yet</p></CardContent></Card>}
      </TabsContent></Tabs>
    </AgentShell>
  );
}
