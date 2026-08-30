'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/Frontend/components/dashboard/dashboard-shell';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Button } from '@/Frontend/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Frontend/components/ui/tabs';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useNotifications } from '@/Frontend/hooks/use-notifications';
import { timeAgo } from '@/Frontend/utils';
import type { Notification } from '@/Frontend/types';
import {
  Bell,
  BellOff,
  CheckCheck,
  Trash2,
  MessageSquare,
  Heart,
  Calendar,
  FileText,
  ShieldCheck,
  Home,
  Settings,
  Loader2,
} from 'lucide-react';

const notificationIcons: Record<string, { icon: typeof Bell; color: string; bg: string }> = {
  'message.new': { icon: MessageSquare, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
  'favorite.new': { icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-500/10' },
  'appointment.NewRequest': { icon: Calendar, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
  'appointment.confirmed': { icon: Calendar, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
  'appointment.cancelled': { icon: Calendar, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-500/10' },
  'appointment.completed': { icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
  'property.verified': { icon: Home, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
  'property.featured': { icon: Home, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
  'document.approved': { icon: FileText, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
  'document.rejected': { icon: FileText, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-500/10' },
  'verification.approved': { icon: ShieldCheck, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
  'verification.rejected': { icon: ShieldCheck, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-500/10' },
  system: { icon: Settings, color: 'text-slate-500', bg: 'bg-slate-50 dark:bg-slate-800' },
};

function getIconInfo(type: string) {
  return notificationIcons[type] ?? notificationIcons.system;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications({ userId: user?.id ?? null });

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const filteredNotifications = useMemo(() => {
    return {
      all: notifications,
      unread: notifications.filter((n) => !n.read),
      read: notifications.filter((n) => n.read),
    };
  }, [notifications]);

  const handleMarkAllAsRead = async () => {
    setMarkingAll(true);
    await markAllAsRead();
    setMarkingAll(false);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    await deleteNotification(id);
    setDeletingId(null);
  };

  const handleClick = async (notif: Notification) => {
    if (!notif.read) {
      await markAsRead(notif.id);
    }
  };

  return (
    <DashboardShell
      title="Notifications"
      description="Stay updated on your account activity"
      action={
        unreadCount > 0 ? (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllAsRead}
            disabled={markingAll}
            className="gap-1.5"
          >
            {markingAll ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCheck className="h-4 w-4" />
            )}
            Mark all read
          </Button>
        ) : undefined
      }
    >
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="shadow-soft">
              <CardContent className="p-4 flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Tabs defaultValue="all">
          <TabsList className="mb-6">
            <TabsTrigger value="all" className="gap-1.5">
              <Bell className="h-4 w-4" />
              All
              <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 px-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {notifications.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="unread" className="gap-1.5">
              <Bell className="h-4 w-4" />
              Unread
              {unreadCount > 0 && (
                <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="read" className="gap-1.5">
              <CheckCheck className="h-4 w-4" />
              Read
            </TabsTrigger>
          </TabsList>

          {(['all', 'unread', 'read'] as const).map((tab) => (
            <TabsContent key={tab} value={tab}>
              {filteredNotifications[tab].length > 0 ? (
                <div className="space-y-3">
                  {filteredNotifications[tab].map((notif) => {
                    const iconInfo = getIconInfo(notif.type);
                    const Icon = iconInfo.icon;
                    return (
                      <Card
                        key={notif.id}
                        className={`shadow-soft transition-all hover:shadow-elevated ${
                          !notif.read
                            ? 'border-accent/30 bg-accent/[0.02]'
                            : ''
                        }`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            {/* Icon */}
                            <button
                              onClick={() => handleClick(notif)}
                              className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 transition-colors ${
                                !notif.read
                                  ? iconInfo.bg
                                  : 'bg-slate-100 dark:bg-slate-800'
                              }`}
                            >
                              <Icon
                                className={`h-5 w-5 ${
                                  !notif.read
                                    ? iconInfo.color
                                    : 'text-slate-400'
                                }`}
                              />
                            </button>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <button
                                onClick={() => handleClick(notif)}
                                className="text-left w-full"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <p
                                    className={`text-sm ${
                                      !notif.read
                                        ? 'font-semibold text-slate-900 dark:text-white'
                                        : 'font-medium text-slate-700 dark:text-slate-300'
                                    }`}
                                  >
                                    {notif.title}
                                  </p>
                                  <span className="text-xs text-slate-400 shrink-0">
                                    {timeAgo(notif.created_at)}
                                  </span>
                                </div>
                                {notif.body && (
                                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                                    {notif.body}
                                  </p>
                                )}
                              </button>

                              {/* Actions */}
                              <div className="mt-2 flex items-center gap-2">
                                {notif.link && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 text-xs gap-1"
                                    asChild
                                  >
                                    <Link href={notif.link}>View</Link>
                                  </Button>
                                )}
                                {!notif.read && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 text-xs gap-1"
                                    onClick={() => markAsRead(notif.id)}
                                  >
                                    Mark read
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-xs gap-1 text-slate-400 hover:text-red-500"
                                  onClick={() => handleDelete(notif.id)}
                                  disabled={deletingId === notif.id}
                                >
                                  {deletingId === notif.id ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-3 w-3" />
                                  )}
                                  Delete
                                </Button>
                              </div>
                            </div>

                            {/* Unread indicator */}
                            {!notif.read && (
                              <span className="h-2.5 w-2.5 rounded-full bg-accent shrink-0 mt-1.5" />
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <Card className="shadow-soft">
                  <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                    <BellOff className="h-12 w-12 text-slate-300 dark:text-slate-700" />
                    <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">
                      {tab === 'unread'
                        ? 'All caught up!'
                        : tab === 'read'
                        ? 'No read notifications'
                        : 'No notifications'}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {tab === 'unread'
                        ? 'You have no unread notifications.'
                        : tab === 'read'
                        ? 'You haven\'t read any notifications yet.'
                        : 'You\'ll see updates about your properties and messages here.'}
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </DashboardShell>
  );
}
