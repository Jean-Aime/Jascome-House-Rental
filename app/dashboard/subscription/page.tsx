'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/Frontend/components/dashboard/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Badge } from '@/Frontend/components/ui/badge';
import { Button } from '@/Frontend/components/ui/button';
import { Separator } from '@/Frontend/components/ui/separator';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/Frontend/components/ui/dialog';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchUserSubscription, createCheckoutSession, cancelSubscription } from '@/Backend/queries';
import type { PlanId, Subscription } from '@/Backend/queries';
import { PLAN_LIMITS } from '@/Backend/queries';
import { Zap, Star, Crown, CheckCircle2, X, ArrowUpRight, Loader2, CreditCard, Calendar, Shield, ExternalLink } from 'lucide-react';

const PLAN_META: Record<PlanId, {
  name: string;
  price: number;
  period: string;
  icon: typeof Zap;
  color: string;
  bg: string;
  features: string[];
}> = {
  free: {
    name: 'Free',
    price: 0,
    period: '',
    icon: Zap,
    color: 'text-slate-500',
    bg: 'bg-slate-50 dark:bg-slate-800/50',
    features: ['Up to 3 property listings', 'Basic search placement', 'Email support'],
  },
  pro: {
    name: 'Professional',
    price: 25000,
    period: '/month',
    icon: Star,
    color: 'text-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-500/10',
    features: ['Up to 20 property listings', 'Advanced analytics', 'Priority search', 'Featured badge', 'Priority support'],
  },
  enterprise: {
    name: 'Enterprise',
    price: 75000,
    period: '/month',
    icon: Crown,
    color: 'text-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-500/10',
    features: ['Unlimited listings', 'Full analytics', 'Top placement', 'Team management', 'Dedicated manager', 'Custom branding'],
  },
};

export default function SubscriptionPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<PlanId | null>(null);
  const [cancelDialog, setCancelDialog] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const currentPlan: PlanId = subscription?.plan_id ?? 'free';
  const meta = PLAN_META[currentPlan];
  const limits = PLAN_LIMITS[currentPlan];

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetchUserSubscription(user.id).then((sub) => {
      setSubscription(sub);
      setLoading(false);
    });
  }, [user]);

  const handleUpgrade = async (planId: PlanId) => {
    if (!user) return;
    setUpgrading(planId);
    const { url, error } = await createCheckoutSession(user.id, planId);
    setUpgrading(null);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
      return;
    }
    if (url) {
      window.location.href = url;
    } else {
      toast({ title: 'Upgraded!', description: `You are now on the ${PLAN_META[planId].name} plan.` });
      const sub = await fetchUserSubscription(user.id);
      setSubscription(sub);
    }
  };

  const handleCancel = async () => {
    if (!user) return;
    setCancelling(true);
    const { error } = await cancelSubscription(user.id);
    setCancelling(false);
    setCancelDialog(false);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Subscription cancelled', description: 'Your plan remains active until the end of the billing period.' });
      setSubscription(null);
    }
  };

  if (loading) {
    return (
      <DashboardShell title="Subscription" description="Manage your plan and billing">
        <div className="max-w-2xl space-y-6">
          <Card className="shadow-soft"><CardContent className="p-6 space-y-4">
            <Skeleton className="h-8 w-48" /><Skeleton className="h-5 w-32" /><Skeleton className="h-10 w-40" />
          </CardContent></Card>
          <Card className="shadow-soft"><CardContent className="p-6 space-y-4">
            <Skeleton className="h-5 w-40" /><Skeleton className="h-20 w-full" />
          </CardContent></Card>
        </div>
      </DashboardShell>
    );
  }

  const Icon = meta.icon;

  return (
    <DashboardShell title="Subscription" description="Manage your plan and billing">
      <div className="max-w-2xl space-y-6">
        {/* Current Plan Card */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-base">Current Plan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${meta.bg}`}>
                <Icon className={`h-7 w-7 ${meta.color}`} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{meta.name}</h2>
                  {currentPlan !== 'free' && <Badge className="bg-emerald-500 text-white text-xs">Active</Badge>}
                  {currentPlan === 'free' && <Badge variant="secondary">Free</Badge>}
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {meta.price > 0 ? `RWF ${meta.price.toLocaleString()}${meta.period}` : 'No active subscription'}
                </p>
              </div>
            </div>

            {subscription && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />Started</span>
                  <span className="font-medium text-slate-900 dark:text-white">{new Date(subscription.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </div>
                {subscription.expires_at && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5"><CreditCard className="h-3.5 w-3.5" />Renews</span>
                    <span className="font-medium text-slate-900 dark:text-white">{new Date(subscription.expires_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5"><Shield className="h-3.5 w-3.5" />Payment</span>
                  <span className="font-medium text-slate-900 dark:text-white capitalize">{subscription.payment_method ?? 'N/A'}</span>
                </div>
              </div>
            )}

            {/* Plan Features */}
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Your Plan Includes</h3>
              <ul className="space-y-2">
                {meta.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Limits */}
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Usage Limits</h3>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Property listings</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {limits.maxListings === -1 ? 'Unlimited' : `Up to ${limits.maxListings}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Featured listings</span>
                  <span className="font-medium text-slate-900 dark:text-white">{limits.featuredListings ? '✓ Included' : '✗ Not included'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Advanced analytics</span>
                  <span className="font-medium text-slate-900 dark:text-white">{limits.advancedAnalytics ? '✓ Included' : '✗ Not included'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Priority placement</span>
                  <span className="font-medium text-slate-900 dark:text-white">{limits.priorityPlacement ? '✓ Included' : '✗ Not included'}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Upgrade Options */}
        {currentPlan !== 'enterprise' && (
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-base">Upgrade Your Plan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(Object.keys(PLAN_META) as PlanId[])
                .filter((p) => {
                  const order: PlanId[] = ['free', 'pro', 'enterprise'];
                  return order.indexOf(p) > order.indexOf(currentPlan);
                })
                .map((planId) => {
                  const plan = PLAN_META[planId];
                  const PlanIcon = plan.icon;
                  return (
                    <div key={planId} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${plan.bg}`}>
                          <PlanIcon className={`h-5 w-5 ${plan.color}`} />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{plan.name}</p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">RWF {plan.price.toLocaleString()}{plan.period}</p>
                        </div>
                      </div>
                      <Button size="sm" onClick={() => handleUpgrade(planId)} disabled={upgrading === planId}>
                        {upgrading === planId ? (
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ArrowUpRight className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        Upgrade
                      </Button>
                    </div>
                  );
                })}
            </CardContent>
          </Card>
        )}

        {/* Cancel */}
        {currentPlan !== 'free' && (
          <Card className="shadow-soft border-red-200 dark:border-red-800/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">Cancel Subscription</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Your plan will remain active until the end of the billing period.</p>
                </div>
                <Button variant="destructive" size="sm" onClick={() => setCancelDialog(true)}>
                  <X className="mr-1.5 h-3.5 w-3.5" />Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* No subscription — link to pricing */}
        {currentPlan === 'free' && (
          <Card className="shadow-soft">
            <CardContent className="p-6 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Ready to unlock more features?</p>
              <Button asChild>
                <Link href="/pricing">
                  View Plans & Pricing
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={cancelDialog} onOpenChange={setCancelDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600 dark:text-red-400">Cancel Subscription</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel your {meta.name} subscription?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Your subscription will remain active until the end of the current billing period.
              After that, you&apos;ll be downgraded to the Free plan with limited features.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialog(false)}>Keep Plan</Button>
            <Button variant="destructive" onClick={handleCancel} disabled={cancelling}>
              {cancelling ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <X className="mr-2 h-4 w-4" />}
              {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
