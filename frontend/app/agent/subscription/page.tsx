'use client';
import { useState, useEffect } from 'react';
import { AgentShell } from '@/components/agent/agent-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { fetchUserSubscription, cancelSubscription, createCheckoutSession, PLAN_LIMITS, type PlanId } from '@/queries';
import { CreditCard, CheckCircle2, Loader2, Zap, Briefcase, Crown } from 'lucide-react';
export default function AgentSubscriptionPage() {
  const { user } = useAuth();
  const [sub, setSub] = useState<any>(null); const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false); const [cancelling, setCancelling] = useState(false);
  useEffect(() => { if (!user) return; (async () => { setLoading(true); setSub(await fetchUserSubscription(user.id)); setLoading(false); })(); }, [user]);
  const currentPlan: PlanId = sub?.plan_id ?? 'free';
  const plans = [
    { id: 'free' as PlanId, name: 'Free', price: '0 RWF', icon: Briefcase, features: ['3 listings', 'Basic analytics'] },
    { id: 'pro' as PlanId, name: 'Pro', price: '25,000 RWF/mo', icon: Zap, features: ['20 listings', 'Featured listings', 'Advanced analytics', 'Priority support'], recommended: true },
    { id: 'enterprise' as PlanId, name: 'Enterprise', price: '75,000 RWF/mo', icon: Crown, features: ['Unlimited listings', 'Featured listings', 'Advanced analytics', 'Dedicated manager'] },
  ];
  const handleUpgrade = async (planId: PlanId) => { setUpgrading(true); const { url } = await createCheckoutSession(user!.id, planId); setUpgrading(false); if (url) window.location.href = url; };
  return (
    <AgentShell title="Subscription" description="Manage your plan and billing">
      {loading ? <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-6"><Skeleton className="h-8 w-48" /></CardContent></Card>)}</div>
      : <>
        {sub && <Card className="shadow-soft mb-6 border-emerald-200"><CardContent className="p-6"><div className="flex items-center justify-between"><div><h3 className="font-semibold text-slate-900 dark:text-white">Current: {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)}</h3><p className="text-sm text-slate-500">Since {new Date(sub.created_at).toLocaleDateString()}</p></div><div className="flex items-center gap-2"><Badge className="bg-emerald-500"><CheckCircle2 className="mr-1 h-3 w-3" />Active</Badge>{currentPlan !== 'free' && <Button variant="outline" size="sm" onClick={async () => { setCancelling(true); await cancelSubscription(user!.id); setCancelling(false); setSub(null); }} disabled={cancelling}>Cancel</Button>}</div></div></CardContent></Card>}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">{plans.map((plan) => { const Icon = plan.icon; const isCurrent = plan.id === currentPlan; return (
          <Card key={plan.id} className={`shadow-soft ${plan.recommended ? 'border-blue-500 ring-1 ring-blue-500/20' : ''} ${isCurrent ? 'bg-slate-50 dark:bg-slate-800/50' : ''}`}>
            <CardHeader className="text-center"><div className="flex justify-center"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800"><Icon className="h-6 w-6 text-slate-600 dark:text-slate-300" /></div></div><CardTitle className="text-lg">{plan.name}</CardTitle><p className="text-2xl font-bold text-slate-900 dark:text-white">{plan.price}</p></CardHeader>
            <CardContent><ul className="space-y-2.5 mb-6">{plan.features.map((f) => <li key={f} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />{f}</li>)}</ul>
            {isCurrent ? <Button className="w-full" disabled variant="secondary">Current</Button> : plan.id === 'free' ? <Button className="w-full" variant="outline" disabled>Downgrade</Button> : <Button className="w-full" onClick={() => handleUpgrade(plan.id)} disabled={upgrading}>{upgrading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Upgrade to {plan.name}</Button>}
            </CardContent>
          </Card>
        ); })}</div>
      </>}
    </AgentShell>
  );
}
