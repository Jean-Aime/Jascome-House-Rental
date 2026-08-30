'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from '@/components/ui/sheet';
import { LayoutDashboard, Home, Building2, Users, Calendar, MessageSquare, Settings, Bell, FileText, BarChart3, ShieldCheck, Menu, LogOut, Plus, CreditCard, Briefcase, TrendingUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { RouteGuard } from '@/components/auth/route-guard';
import { useNotifications } from '@/hooks/use-notifications';

const navItems = [
  { href: '/developer', label: 'Overview', icon: LayoutDashboard },
  { href: '/developer/projects', label: 'Projects', icon: Building2 },
  { href: '/developer/properties', label: 'Properties', icon: Home },
  { href: '/developer/leads', label: 'Leads & Inquiries', icon: Users },
  { href: '/developer/appointments', label: 'Appointments', icon: Calendar },
  { href: '/developer/messages', label: 'Messages', icon: MessageSquare },
  { href: '/developer/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/developer/documents', label: 'Documents', icon: FileText },
  { href: '/developer/verification', label: 'Verification', icon: ShieldCheck },
  { href: '/developer/subscription', label: 'Subscription', icon: CreditCard },
  { href: '/developer/notifications', label: 'Notifications', icon: Bell },
  { href: '/developer/settings', label: 'Settings', icon: Settings },
];

export function DeveloperShell({ children, title, description, action }: { children: ReactNode; title: string; description?: string; action?: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { unreadCount } = useNotifications({ userId: user?.id ?? null });

  const displayName = user?.user_metadata?.full_name ?? user?.email?.split('@')[0] ?? 'Developer';
  const displayEmail = user?.email ?? '';
  const avatarUrl = (user?.user_metadata?.avatar_url as string) ?? '';

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2.5 px-6 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 shadow-lg shadow-purple-500/20"><Building2 className="h-5 w-5 text-white" /></div>
        <div><span className="font-display text-sm font-bold text-slate-900 dark:text-white">Developer Panel</span><span className="block text-[9px] uppercase tracking-widest text-slate-500">Rwanda Prop</span></div>
      </Link>
      <div className="px-4 py-3"><Button className="w-full" size="sm" asChild><Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />New Listing</Link></Button></div>
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors', isActive ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800')}>
              <Icon className="h-4 w-4 shrink-0" />{item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 dark:border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
          {avatarUrl ? <img src={avatarUrl} alt={displayName} className="h-10 w-10 rounded-full object-cover" /> : <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-500/20 text-sm font-semibold text-purple-600 dark:text-purple-400">{displayName[0]?.toUpperCase()}</div>}
          <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{displayName}</p><p className="text-xs text-slate-500 dark:text-slate-400 truncate">{displayEmail}</p></div>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => signOut().then(() => router.push('/login'))}><LogOut className="h-4 w-4" /></Button>
        </div>
      </div>
    </div>
  );

  return (
    <RouteGuard requireRole="developer">
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"><SidebarContent /></aside>
        <div className="lg:pl-64">
          <header className="sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center gap-4">
              <Sheet>
                <SheetTrigger asChild><Button variant="outline" size="icon" className="lg:hidden"><Menu className="h-5 w-5" /></Button></SheetTrigger>
                <SheetContent side="left" className="w-[280px] p-0"><SheetHeader className="sr-only"><SheetTitle>Navigation</SheetTitle></SheetHeader><SidebarContent /></SheetContent>
              </Sheet>
              <div>
                <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">{title}</h1>
                {description && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400 hidden sm:block">{description}</p>}
              </div>
            </div>
            <div className="flex items-center gap-3">{action}<Button variant="ghost" size="icon" className="relative" asChild><Link href="/developer/notifications"><Bell className="h-5 w-5" />{unreadCount > 0 && <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-purple-500 px-1 text-[10px] font-bold text-white">{unreadCount > 99 ? '99+' : unreadCount}</span>}</Link></Button></div>
          </header>
          <main className="p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </RouteGuard>
  );
}
