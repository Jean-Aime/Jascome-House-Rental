'use client';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import { AgentShell } from '@/components/agent/agent-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useNotifications } from '@/hooks/use-notifications';
import { timeAgo } from '@/utils';
import { Bell, BellOff, CheckCheck, Trash2, MessageSquare, Heart, Calendar, FileText, ShieldCheck, Home, Settings, Loader2 } from 'lucide-react';
const iconMap: Record<string, { icon: typeof Bell; color: string; bg: string }> = { 'message.new': { icon: MessageSquare, color: 'text-blue-500', bg: 'bg-blue-50' }, 'favorite.new': { icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50' }, 'appointment.NewRequest': { icon: Calendar, color: 'text-amber-500', bg: 'bg-amber-50' }, 'appointment.confirmed': { icon: Calendar, color: 'text-emerald-500', bg: 'bg-emerald-50' }, 'property.verified': { icon: Home, color: 'text-emerald-500', bg: 'bg-emerald-50' }, 'document.approved': { icon: FileText, color: 'text-emerald-500', bg: 'bg-emerald-50' }, 'verification.approved': { icon: ShieldCheck, color: 'text-emerald-500', bg: 'bg-emerald-50' }, system: { icon: Settings, color: 'text-slate-500', bg: 'bg-slate-50' } };
export default function AgentNotificationsPage() {
  const { user } = useAuth(); const { notifications, unreadCount, loading, markAsRead, markAllAsRead, deleteNotification } = useNotifications({ userId: user?.id ?? null });
  const [delId, setDelId] = useState<string | null>(null); const [markingAll, setMarkingAll] = useState(false);
  const filtered = useMemo(() => ({ all: notifications, unread: notifications.filter((n) => !n.read) }), [notifications]);
  return (
    <AgentShell title="Notifications" description="Stay updated" action={unreadCount > 0 ? <Button variant="outline" size="sm" onClick={async () => { setMarkingAll(true); await markAllAsRead(); setMarkingAll(false); }} disabled={markingAll}>{markingAll ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCheck className="h-4 w-4" />} Mark all read</Button> : undefined}>
      {loading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-4 flex items-center gap-4"><Skeleton className="h-10 w-10 rounded-xl" /><div className="flex-1 space-y-1"><Skeleton className="h-4 w-48" /><Skeleton className="h-3 w-32" /></div></CardContent></Card>)}</div>
      : <Tabs defaultValue="all"><TabsList className="mb-6">
        <TabsTrigger value="all" className="gap-1.5"><Bell className="h-4 w-4" />All <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 px-1.5 text-xs font-semibold">{notifications.length}</span></TabsTrigger>
        <TabsTrigger value="unread" className="gap-1.5"><Bell className="h-4 w-4" />Unread {unreadCount > 0 && <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-semibold text-white">{unreadCount}</span>}</TabsTrigger>
      </TabsList>
      {(['all', 'unread'] as const).map((tab) => <TabsContent key={tab} value={tab}>
        {filtered[tab].length > 0 ? <div className="space-y-3">{filtered[tab].map((n) => { const info = iconMap[n.type] ?? iconMap.system; const Icon = info.icon; return (
          <Card key={n.id} className={`shadow-soft transition-all hover:shadow-elevated ${!n.read ? 'border-accent/30 bg-accent/[0.02]' : ''}`}><CardContent className="p-4"><div className="flex items-start gap-4">
            <button onClick={() => !n.read && markAsRead(n.id)} className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${!n.read ? info.bg : 'bg-slate-100 dark:bg-slate-800'}`}><Icon className={`h-5 w-5 ${!n.read ? info.color : 'text-slate-400'}`} /></button>
            <div className="flex-1 min-w-0"><div className="flex items-center justify-between gap-2"><p className={`text-sm ${!n.read ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>{n.title}</p><span className="text-xs text-slate-400 shrink-0">{timeAgo(n.created_at)}</span></div>
            {n.body && <p className="text-sm text-slate-500 mt-0.5 line-clamp-2">{n.body}</p>}
            <div className="mt-2 flex items-center gap-2">{n.link && <Button variant="ghost" size="sm" className="h-7 text-xs" asChild><Link href={n.link}>View</Link></Button>}{!n.read && <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => markAsRead(n.id)}>Read</Button>}<Button variant="ghost" size="sm" className="h-7 text-xs text-slate-400 hover:text-red-500" onClick={() => { setDelId(n.id); deleteNotification(n.id); }} disabled={delId === n.id}><Trash2 className="h-3 w-3" /></Button></div>
            </div>
            {!n.read && <span className="h-2.5 w-2.5 rounded-full bg-accent shrink-0 mt-1.5" />}
          </div></CardContent></Card>
        ); })}</div>
        : <Card className="shadow-soft"><CardContent className="flex flex-col items-center justify-center py-16"><BellOff className="h-12 w-12 text-slate-300 dark:text-slate-700" /><p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">{tab === 'unread' ? 'All caught up!' : 'No notifications'}</p></CardContent></Card>}
      </TabsContent>)}</Tabs>}
    </AgentShell>
  );
}
