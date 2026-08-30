'use client';

import { useState, useEffect } from 'react';
import { AdminShell } from '@/Frontend/components/admin/admin-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Badge } from '@/Frontend/components/ui/badge';
import { Button } from '@/Frontend/components/ui/button';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Frontend/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/Frontend/components/ui/dialog';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { useToast } from '@/Frontend/hooks/use-toast';
import { supabase } from '@/Backend/supabase';
import { formatPrice } from '@/Frontend/utils';
import {
  CreditCard, TrendingUp, DollarSign, Receipt, Users, Star,
  CheckCircle2, Crown, Zap, Building2, Loader2, Save, Pencil,
} from 'lucide-react';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    period: '',
    description: 'Basic listing access',
    icon: Zap,
    color: 'text-slate-500',
    bg: 'bg-slate-50 dark:bg-slate-800/50',
    features: [
      'Up to 3 property listings',
      'Basic analytics',
      'Standard search placement',
      'Email support',
    ],
  },
  {
    id: 'pro',
    name: 'Professional',
    price: 25000,
    period: '/month',
    description: 'For active agents & owners',
    icon: Star,
    color: 'text-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-500/10',
    popular: true,
    features: [
      'Up to 20 property listings',
      'Advanced analytics & insights',
      'Priority search placement',
      'Featured listing badge',
      'Priority support',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 75000,
    period: '/month',
    description: 'For agencies & developers',
    icon: Crown,
    color: 'text-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-500/10',
    features: [
      'Unlimited property listings',
      'Full analytics dashboard',
      'Top search placement',
      'Premium featured listings',
      'Agent team management',
      'Dedicated account manager',
      'Custom branding',
    ],
  },
];

interface Subscription {
  id: string;
  user_id: string;
  plan_id: string;
  status: string;
  amount: number;
  created_at: string;
  expires_at: string | null;
  profiles: { full_name: string; email: string } | null;
}

export default function AdminPaymentsPage() {
  const { toast } = useToast();
  const [stats, setStats] = useState({ totalRevenue: 0, activeSubscriptions: 0, featuredListings: 0 });
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [subRes, featuredRes] = await Promise.all([
        supabase
          .from('subscriptions')
          .select('id, user_id, plan_id, status, amount, created_at, expires_at, profiles(full_name, email)')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('properties')
          .select('id', { count: 'exact', head: true })
          .eq('featured', true),
      ]);

      const subs = (subRes.data as unknown as Subscription[]) ?? [];
      const active = subs.filter((s) => s.status === 'active');
      const totalRevenue = active.reduce((sum, s) => sum + (s.amount || 0), 0);

      setSubscriptions(subs);
      setStats({
        totalRevenue,
        activeSubscriptions: active.length,
        featuredListings: featuredRes.count ?? 0,
      });
      setLoading(false);
    })();
  }, []);

  const formatDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  return (
    <AdminShell title="Payments" description="Manage subscriptions, plans, and revenue">
      <Tabs defaultValue="overview">
        <TabsList className="mb-6">
          <TabsTrigger value="overview"><DollarSign className="mr-1.5 h-4 w-4" />Overview</TabsTrigger>
          <TabsTrigger value="plans"><CreditCard className="mr-1.5 h-4 w-4" />Plans</TabsTrigger>
          <TabsTrigger value="subscriptions"><Users className="mr-1.5 h-4 w-4" />Subscriptions</TabsTrigger>
        </TabsList>

        {/* OVERVIEW TAB */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
            {[
              { label: 'Total Revenue', value: formatPrice(stats.totalRevenue, 'RWF'), icon: DollarSign, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
              { label: 'Active Subscriptions', value: String(stats.activeSubscriptions), icon: CreditCard, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
              { label: 'Featured Listings', value: String(stats.featuredListings), icon: Star, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} className="shadow-soft">
                  <CardContent className="p-5">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}>
                      <Icon className={`h-5 w-5 ${stat.color}`} />
                    </div>
                    <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Plans Preview */}
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">Subscription Plans</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              return (
                <Card key={plan.id} className={`shadow-soft relative ${plan.popular ? 'ring-2 ring-blue-500' : ''}`}>
                  {plan.popular && <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-500">Most Popular</Badge>}
                  <CardContent className="p-6 text-center">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl mx-auto ${plan.bg}`}>
                      <Icon className={`h-6 w-6 ${plan.color}`} />
                    </div>
                    <h4 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">{plan.name}</h4>
                    <p className="mt-1 text-sm text-slate-500">{plan.description}</p>
                    <div className="mt-4">
                      <span className="text-3xl font-bold text-slate-900 dark:text-white">
                        {plan.price === 0 ? 'Free' : formatPrice(plan.price, 'RWF')}
                      </span>
                      {plan.period && <span className="text-sm text-slate-400">{plan.period}</span>}
                    </div>
                    <ul className="mt-6 space-y-2 text-left">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* PLANS TAB */}
        <TabsContent value="plans">
          <Card className="shadow-soft">
            <CardHeader><CardTitle className="text-base">Manage Plans</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm text-slate-500 mb-4">Plan pricing and features are configured in the codebase. To add Stripe integration, connect your Stripe account from Settings.</p>
              <div className="space-y-3">
                {PLANS.map((plan) => {
                  const Icon = plan.icon;
                  const count = subscriptions.filter((s) => s.plan_id === plan.id && s.status === 'active').length;
                  return (
                    <div key={plan.id} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                      <div className="flex items-center gap-4">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${plan.bg}`}>
                          <Icon className={`h-5 w-5 ${plan.color}`} />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{plan.name}</p>
                          <p className="text-sm text-slate-500">
                            {plan.price === 0 ? 'Free' : `${formatPrice(plan.price, 'RWF')}${plan.period}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="secondary">{count} active</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SUBSCRIPTIONS TAB */}
        <TabsContent value="subscriptions">
          <Card className="shadow-soft">
            <CardHeader><CardTitle className="text-base">Active Subscriptions</CardTitle></CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {Array.from({ length: 4 }).map((_, i) => <div key={i} className="p-4"><Skeleton className="h-4 w-48" /><Skeleton className="mt-2 h-3 w-32" /></div>)}
                </div>
              ) : subscriptions.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {subscriptions.map((sub) => (
                    <div key={sub.id} className="flex items-center justify-between p-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{sub.profiles?.full_name ?? 'Unknown'}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{sub.profiles?.email ?? sub.user_id}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={sub.status === 'active' ? 'default' : 'secondary'}>{sub.status}</Badge>
                        <Badge variant="secondary" className="capitalize">{sub.plan_id}</Badge>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">{formatPrice(sub.amount || 0, 'RWF')}</span>
                        <span className="text-xs text-slate-400">{formatDate(sub.created_at)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Receipt className="h-12 w-12 text-slate-300 dark:text-slate-700" />
                  <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No subscriptions yet</p>
                  <p className="mt-1 text-sm text-slate-500">Subscriptions will appear here once users sign up for a plan.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AdminShell>
  );
}
