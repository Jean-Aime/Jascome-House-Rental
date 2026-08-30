'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { DashboardShell } from '@/Frontend/components/dashboard/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Badge } from '@/Frontend/components/ui/badge';
import { Button } from '@/Frontend/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Frontend/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/Frontend/components/ui/avatar';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useToast } from '@/Frontend/hooks/use-toast';
import {
  fetchAppointments,
  fetchIncomingAppointments,
  updateAppointmentStatus,
} from '@/Backend/queries';
import {
  Calendar, Clock, MapPin, CalendarDays, CheckCircle2, XCircle,
  Loader2, User, Home, MessageSquare,
} from 'lucide-react';

interface Appointment {
  id: string;
  date: string;
  time: string;
  status: string;
  notes: string | null;
  properties: { title: string; slug: string; sector: string; district: string; images: Array<{ url: string }> } | null;
  profiles?: { full_name: string; avatar_url: string | null } | null;
}

export default function AppointmentsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [myBookings, setMyBookings] = useState<Appointment[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const [bookings, incoming] = await Promise.all([
        fetchAppointments(user.id),
        fetchIncomingAppointments(user.id),
      ]);
      setMyBookings(bookings as Appointment[]);
      setIncomingRequests(incoming as Appointment[]);
      setLoading(false);
    })();
  }, [user]);

  const handleStatusUpdate = async (appointmentId: string, status: 'confirmed' | 'cancelled' | 'completed') => {
    setActionLoading(appointmentId);
    const { error } = await updateAppointmentStatus(appointmentId, status);
    setActionLoading(null);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
      return;
    }
    const label = status === 'confirmed' ? 'confirmed' : status === 'cancelled' ? 'cancelled' : 'completed';
    toast({ title: `Appointment ${label}`, description: `The appointment has been ${label}.` });

    // Update both lists
    setMyBookings((prev) => prev.map((a) => a.id === appointmentId ? { ...a, status } : a));
    setIncomingRequests((prev) => prev.map((a) => a.id === appointmentId ? { ...a, status } : a));
  };

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge className="bg-emerald-500 gap-1"><CheckCircle2 className="h-3 w-3" />Confirmed</Badge>;
      case 'cancelled':
        return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />Cancelled</Badge>;
      case 'completed':
        return <Badge className="bg-blue-500 gap-1"><CheckCircle2 className="h-3 w-3" />Completed</Badge>;
      default:
        return <Badge variant="secondary" className="gap-1"><Clock className="h-3 w-3" />Pending</Badge>;
    }
  };

  const pendingCount = incomingRequests.filter((a) => a.status === 'pending').length;

  return (
    <DashboardShell title="Appointments" description="Manage your property viewings and meetings">
      <Tabs defaultValue="incoming">
        <TabsList className="mb-6">
          <TabsTrigger value="incoming" className="gap-1.5">
            <Home className="h-4 w-4" />
            Incoming Requests
            {pendingCount > 0 && (
              <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-xs font-semibold text-white">
                {pendingCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="bookings" className="gap-1.5">
            <Calendar className="h-4 w-4" />
            My Bookings
          </TabsTrigger>
        </TabsList>

        {/* INCOMING REQUESTS (for property owners) */}
        <TabsContent value="incoming">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="shadow-soft"><CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-12 w-12 rounded-xl" />
                    <div className="flex-1 space-y-2"><Skeleton className="h-4 w-48" /><Skeleton className="h-3 w-32" /></div>
                    <Skeleton className="h-6 w-20" />
                  </div>
                  <div className="mt-4 flex gap-2"><Skeleton className="h-9 w-24" /><Skeleton className="h-9 w-24" /></div>
                </CardContent></Card>
              ))}
            </div>
          ) : incomingRequests.length > 0 ? (
            <div className="space-y-4">
              {incomingRequests.map((apt) => (
                <Card key={apt.id} className="shadow-soft hover:shadow-elevated transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                      {/* Property Image */}
                      {apt.properties?.images?.[0]?.url && (
                        <div className="relative h-24 w-32 shrink-0 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                          <Image src={apt.properties.images[0].url} alt={apt.properties.title} fill sizes="128px" className="object-cover" />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        {/* Property Info */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="font-semibold text-slate-900 dark:text-white truncate">
                              {apt.properties?.title ?? 'Property'}
                            </h3>
                            <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                              <MapPin className="h-3.5 w-3.5 shrink-0" />
                              {apt.properties?.sector}, {apt.properties?.district}
                            </div>
                          </div>
                          {getStatusBadge(apt.status)}
                        </div>

                        {/* Requester Info */}
                        <div className="mt-3 flex items-center gap-2">
                          <Avatar className="h-7 w-7">
                            {apt.profiles?.avatar_url && <AvatarImage src={apt.profiles.avatar_url} />}
                            <AvatarFallback className="text-xs">{apt.profiles?.full_name?.[0] ?? 'U'}</AvatarFallback>
                          </Avatar>
                          <div>
                            <span className="text-sm font-medium text-slate-900 dark:text-white">
                              {apt.profiles?.full_name ?? 'User'}
                            </span>
                            <span className="text-sm text-slate-400"> requested a viewing</span>
                          </div>
                        </div>

                        {/* Date & Notes */}
                        <div className="mt-3 flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 text-slate-400" />
                            {formatDate(apt.date)}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-slate-400" />
                            {apt.time}
                          </span>
                        </div>
                        {apt.notes && (
                          <div className="mt-2 flex items-start gap-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-3">
                            <MessageSquare className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                            <p className="text-sm text-slate-600 dark:text-slate-300">{apt.notes}</p>
                          </div>
                        )}

                        {/* Action Buttons (only for pending) */}
                        {apt.status === 'pending' && (
                          <div className="mt-4 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                            <Button
                              size="sm"
                              onClick={() => handleStatusUpdate(apt.id, 'confirmed')}
                              disabled={actionLoading === apt.id}
                            >
                              {actionLoading === apt.id ? (
                                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                              )}
                              Confirm
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleStatusUpdate(apt.id, 'cancelled')}
                              disabled={actionLoading === apt.id}
                            >
                              <XCircle className="mr-1.5 h-3.5 w-3.5" />
                              Reject
                            </Button>
                            {apt.properties && (
                              <Button size="sm" variant="ghost" asChild className="ml-auto">
                                <Link href={`/property/${apt.properties.slug}`}>View Property</Link>
                              </Button>
                            )}
                          </div>
                        )}

                        {/* Completed/Cancelled actions */}
                        {apt.status === 'confirmed' && (
                          <div className="mt-4 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleStatusUpdate(apt.id, 'completed')}
                              disabled={actionLoading === apt.id}
                            >
                              <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                              Mark Completed
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-rose-500 hover:text-rose-600"
                              onClick={() => handleStatusUpdate(apt.id, 'cancelled')}
                              disabled={actionLoading === apt.id}
                            >
                              Cancel
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="shadow-soft">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <Home className="h-12 w-12 text-slate-300 dark:text-slate-700" />
                <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No incoming requests</p>
                <p className="mt-1 text-sm text-slate-500">When someone schedules a viewing for your properties, it will appear here.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* MY BOOKINGS (outgoing requests by the user) */}
        <TabsContent value="bookings">
          {loading ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="shadow-soft"><CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-12 w-12 rounded-xl" />
                    <div className="flex-1 space-y-2"><Skeleton className="h-4 w-48" /><Skeleton className="h-3 w-32" /></div>
                  </div>
                </CardContent></Card>
              ))}
            </div>
          ) : myBookings.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {myBookings.map((apt) => (
                <Card key={apt.id} className="shadow-soft hover:shadow-elevated transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0">
                          <Calendar className="h-6 w-6 text-slate-500" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-slate-900 dark:text-white truncate">
                            {apt.properties?.title ?? 'Property'}
                          </h3>
                          <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                            <MapPin className="h-3.5 w-3.5" />
                            {apt.properties?.sector}, {apt.properties?.district}
                          </div>
                        </div>
                      </div>
                      {getStatusBadge(apt.status)}
                    </div>

                    {apt.notes && (
                      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 italic">&ldquo;{apt.notes}&rdquo;</p>
                    )}

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
                      <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                        <Clock className="h-4 w-4 text-slate-400" />
                        {formatDate(apt.date)} at {apt.time}
                      </div>
                      <div className="flex items-center gap-2">
                        {apt.status === 'pending' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-rose-500 hover:text-rose-600"
                            onClick={() => handleStatusUpdate(apt.id, 'cancelled')}
                            disabled={actionLoading === apt.id}
                          >
                            Cancel
                          </Button>
                        )}
                        {apt.properties && (
                          <Button size="sm" variant="ghost" asChild>
                            <Link href={`/property/${apt.properties.slug}`}>View Property</Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="shadow-soft">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <CalendarDays className="h-12 w-12 text-slate-300 dark:text-slate-700" />
                <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No bookings yet</p>
                <p className="mt-1 text-sm text-slate-500">Schedule a viewing from any property page.</p>
                <Button asChild className="mt-6"><Link href="/buy">Browse Properties</Link></Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </DashboardShell>
  );
}
