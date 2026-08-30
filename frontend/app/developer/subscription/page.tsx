'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { DeveloperShell } from '@/components/developer/developer-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { fetchUserSubscription, cancelSubscription, createCheckoutSession, PLAN_LIMITS, type PlanId } from '@/queries';
import { CreditCard, CheckCircle2, X, Loader2, Zap, Building2, Crown } from 'lucide-react';

export default function DeveloperSubscriptionPage() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => { if (!user) return; (async () => { setLoading(true); const sub = await fetchUserSubscription(user.id); setSubscription(sub); setLoading(false); })(); }, [user]);

  const currentPlan: PlanId = subscription?.plan_id ?? 'free';
  const limits = PLAN_LIMITS[currentPlan];

  const plans = [
    { id: 'free' as PlanId, name: 'Free', price: '0 RWF', icon: Building2, features: ['3 property listings', 'Basic analytics', 'Email support'] },
    { id: 'pro' as PlanId, name: 'Pro', price: '25,000 RWF/mo', icon: Zap, features: ['20 property listings', 'Featured listings', 'Advanced analytics', 'Priority placement', 'Priority support'], recommended: true },
    { id: 'enterprise' as PlanId, name: 'Enterprise', price: '75,000 RWF/mo', icon: Crown, features: ['Unlimited listings', 'Featured listings', 'Advanced analytics', 'Priority placement', 'Dedicated account manager', 'API access'] },
  ];

  const handleUpgrade = async (planId: PlanId) => { setUpgrading(true); const { url, error } = await createCheckoutSession(user!.id, planId); setUpgrading(false); if (error) return; if (url) window.location.href = url; };
  const handleCancel = async () => { setCancelling(true); await cancelSubscription(user!.id); setCancelling(false); setSubscription(null); };

  return (
    <DeveloperShell title="Subscription" description="Manage your plan and billing">
      {loading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-6"><Skeleton className="h-8 w-48" /><Skeleton className="mt-4 h-4 w-64" /></CardContent></Card>)}</div>
      ) : (
        <>
          {subscription && (
            <Card className="shadow-soft mb-6 border-emerald-200 dark:border-emerald-800/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div><h3 className="font-semibold text-slate-900 dark:text-white">Current Plan: {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)}</h3><p className="text-sm text-slate-500 mt-1">Active since {new Date(subscription.created_at).toLocaleDateString()}</p></div>
                  <div className="flex items-center gap-2"><Badge className="bg-emerald-500"><CheckCircle2 className="mr-1 h-3 w-3" />Active</Badge>{currentPlan !== 'free' && <Button variant="outline" size="sm" onClick={handleCancel} disabled={cancelling}>{cancelling ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Cancel'}</Button>}</div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {plans.map((plan) => { const Icon = plan.icon; const isCurrent = plan.id === currentPlan; return (
              <Card key={plan.id} className={`shadow-soft ${plan.recommended ? 'border-purple-500 dark:border-purple-500/50 ring-1 ring-purple-500/20' : ''} ${isCurrent ? 'bg-slate-50 dark:bg-slate-800/50' : ''}`}>
                <CardHeader className="text-center">
                  <div className="flex justify-center"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800"><Icon className="h-6 w-6 text-slate-600 dark:text-slate-300" /></div></div>
                  <CardTitle className="text-lg">{plan.name}</CardTitle>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{plan.price}</p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5 mb-6">{plan.features.map((f) => <li key={f} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />{f}</li>)}</ul>
                  {isCurrent ? <Button className="w-full" disabled variant="secondary">Current Plan</Button> : plan.id === 'free' ? <Button className="w-full" variant="outline" disabled>Downgrade</Button> : <Button className="w-full" onClick={() => handleUpgrade(plan.id)} disabled={upgrading}>{upgrading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Upgrade to {plan.name}</Button>}
                </CardContent>
              </Card>
            ); })}
          </div>
        </>
      )}
    </DeveloperShell>
  );
}
