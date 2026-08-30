'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { DeveloperShell } from '@/components/developer/developer-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { fetchDeveloperLeads } from '@/queries';
import { Users, Mail, Phone, MessageSquare, Calendar, Home, Inbox, ExternalLink } from 'lucide-react';

export default function DeveloperLeadsPage() {
  const { user } = useAuth();
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const data = await fetchDeveloperLeads(user.id);
      setLeads(data);
      setLoading(false);
    })();
  }, [user]);

  const formatTime = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <DeveloperShell title="Leads & Inquiries" description="Track buyer and renter inquiries on your properties">
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-4 flex items-center gap-4"><Skeleton className="h-12 w-12 rounded-full" /><div className="flex-1 space-y-1"><Skeleton className="h-4 w-48" /><Skeleton className="h-3 w-32" /></div></CardContent></Card>)}
        </div>
      ) : leads.length > 0 ? (
        <div className="space-y-3">
          {leads.map((lead) => (
            <Card key={lead.id} className="shadow-soft hover:shadow-elevated transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <Avatar className="h-12 w-12 shrink-0">
                    {lead.userProfile?.avatar_url ? <AvatarImage src={lead.userProfile.avatar_url} /> : null}
                    <AvatarFallback>{lead.userProfile?.full_name?.[0]?.toUpperCase() ?? '?'}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{lead.userProfile?.full_name ?? 'Unknown'}</h3>
                      <span className="text-xs text-slate-400 shrink-0">{formatTime(lead.created_at)}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                      {lead.userProfile?.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{lead.userProfile.email}</span>}
                      {lead.userProfile?.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{lead.userProfile.phone}</span>}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <Badge variant={lead.type === 'purchase' ? 'default' : 'secondary'} className="capitalize">{lead.type}</Badge>
                      {lead.properties && (
                        <Link href={`/property/${lead.properties.slug}`} className="flex items-center gap-1 text-xs text-accent hover:underline">
                          <Home className="h-3 w-3" />{lead.properties.title}
                        </Link>
                      )}
                    </div>
                    {lead.message && (
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 line-clamp-2">{lead.message}</p>
                    )}
                    <div className="mt-3 flex items-center gap-2">
                      {lead.userProfile?.email && (
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/dashboard/messages`}><MessageSquare className="mr-1.5 h-3.5 w-3.5" />Message</Link>
                        </Button>
                      )}
                      {lead.properties && (
                        <Button size="sm" variant="ghost" asChild>
                          <Link href={`/property/${lead.properties.slug}`}><ExternalLink className="mr-1.5 h-3.5 w-3.5" />View Property</Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="shadow-soft">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Inbox className="h-12 w-12 text-slate-300 dark:text-slate-700" />
            <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No leads yet</p>
            <p className="mt-1 text-sm text-slate-500">When buyers or renters inquire about your properties, they will appear here.</p>
          </CardContent>
        </Card>
      )}
    </DeveloperShell>
  );
}
