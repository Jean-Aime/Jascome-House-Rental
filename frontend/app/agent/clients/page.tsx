'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AgentShell } from '@/components/agent/agent-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { fetchAgentClients } from '@/queries';
import { Users, Mail, Phone, MessageSquare, Home, Inbox, ExternalLink } from 'lucide-react';

export default function AgentClientsPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (!user) return; (async () => { setLoading(true); const data = await fetchAgentClients(user.id); setClients(data); setLoading(false); })(); }, [user]);

  const formatTime = (d: string) => { const diff = Date.now() - new Date(d).getTime(); const mins = Math.floor(diff / 60000); if (mins < 60) return `${mins}m ago`; const hrs = Math.floor(mins / 60); if (hrs < 24) return `${hrs}h ago`; return `${Math.floor(hrs / 24)}d ago`; };

  return (
    <AgentShell title="Client Leads" description="Track buyer and renter inquiries on your listings">
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-4 flex items-center gap-4"><Skeleton className="h-12 w-12 rounded-full" /><div className="flex-1 space-y-1"><Skeleton className="h-4 w-48" /><Skeleton className="h-3 w-32" /></div></CardContent></Card>)}</div>
      ) : clients.length > 0 ? (
        <div className="space-y-3">
          {clients.map((client) => (
            <Card key={client.id} className="shadow-soft hover:shadow-elevated transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <Avatar className="h-12 w-12 shrink-0">{client.userProfile?.avatar_url ? <AvatarImage src={client.userProfile.avatar_url} /> : null}<AvatarFallback>{client.userProfile?.full_name?.[0]?.toUpperCase() ?? '?'}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{client.userProfile?.full_name ?? 'Unknown'}</h3>
                      <span className="text-xs text-slate-400 shrink-0">{formatTime(client.created_at)}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                      {client.userProfile?.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{client.userProfile.email}</span>}
                      {client.userProfile?.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{client.userProfile.phone}</span>}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <Badge variant={client.type === 'purchase' ? 'default' : 'secondary'} className="capitalize">{client.type}</Badge>
                      {client.properties && <Link href={`/property/${client.properties.slug}`} className="flex items-center gap-1 text-xs text-accent hover:underline"><Home className="h-3 w-3" />{client.properties.title}</Link>}
                    </div>
                    {client.message && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 line-clamp-2">{client.message}</p>}
                    <div className="mt-3 flex items-center gap-2">
                      <Button size="sm" variant="outline" asChild><Link href="/agent/messages"><MessageSquare className="mr-1.5 h-3.5 w-3.5" />Message</Link></Button>
                      {client.properties && <Button size="sm" variant="ghost" asChild><Link href={`/property/${client.properties.slug}`}><ExternalLink className="mr-1.5 h-3.5 w-3.5" />View Property</Link></Button>}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="shadow-soft"><CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Inbox className="h-12 w-12 text-slate-300 dark:text-slate-700" />
          <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No client leads yet</p>
          <p className="mt-1 text-sm text-slate-500">Inquiries from your listings will appear here.</p>
        </CardContent></Card>
      )}
    </AgentShell>
  );
}
