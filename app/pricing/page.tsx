'use client';

import { useState, useEffect } from 'react';
import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Button } from '@/Frontend/components/ui/button';
import { Badge } from '@/Frontend/components/ui/badge';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchUserSubscription, createCheckoutSession, cancelSubscription } from '@/Backend/queries';
import type { PlanId, Subscription } from '@/Backend/queries';
import { Zap, Star, Crown, CheckCircle2, ArrowRight, Loader2, X } from 'lucide-react';

const PLANS = [
  {
    id: 'free' as PlanId,
    name: 'Free',
    price: 0,
    period: '',
    description: 'Basic listing access for getting started',
    icon: Zap,
    color: 'text-slate-500',
    bg: 'bg-slate-50 dark:bg-slate-800/50',
    border: 'border-slate-200 dark:border-slate-700',
    features: [
      'Up to 3 property listings',
      'Basic search placement',
      'Email support',
      'Standard profile',
    ],
    missing: [
      'Featured listing badge',
      'Advanced analytics',
      'Priority search placement',
    ],
  },
  {
    id: 'pro' as PlanId,
    name: 'Professional',
    price: 25000,
    period: '/month',
    description: 'For active agents & property owners',
    icon: Star,
    color: 'text-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-500/10',
    border: 'border-blue-200 dark:border-blue-800/50',
    popular: true,
    features: [
      'Up to 20 property listings',
      'Advanced analytics & insights',
      'Priority search placement',
      'Featured listing badge',
      'Priority support',
    ],
    missing: [
      'Agent team management',
      'Custom branding',
    ],
  },
  {
    id: 'enterprise' as PlanId,
    name: 'Enterprise',
    price: 75000,
    period: '/month',
    description: 'For agencies & developers',
    icon: Crown,
    color: 'text-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-500/10',
    border: 'border-amber-200 dark:border-amber-800/50',
    features: [
      'Unlimited property listings',
      'Full analytics dashboard',
      'Top search placement',
      'Premium featured listings',
      'Agent team management',
      'Dedicated account manager',
      'Custom branding',
    ],
    missing: [],
  },
];

export default function PricingPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentSub, setCurrentSub] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<PlanId | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetchUserSubscription(user.id).then((sub) => {
      setCurrentSub(sub);
      setLoading(false);
    });
  }, [user]);

  const currentPlan: PlanId = currentSub?.plan_id ?? 'free';

  const handleUpgrade = async (planId: PlanId) => {
    if (!user) {
      toast({ title: 'Sign in required', description: 'Please sign in to upgrade your plan.', variant: 'destructive' });
      return;
    }
    setUpgrading(planId);
    const { url, error } = await createCheckoutSession(user.id, planId);
    setUpgrading(null);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
      return;
    }
    if (url) {
      // Stripe mode — redirect to Stripe Checkout
      window.location.href = url;
    } else {
      // Local mode — subscription created directly
      toast({ title: 'Upgraded!', description: `You are now on the ${PLANS.find((p) => p.id === planId)?.name} plan.` });
      const sub = await fetchUserSubscription(user.id);
      setCurrentSub(sub);
    }
  };

  const handleCancel = async () => {
    if (!user) return;
    setCancelling(true);
    const { error } = await cancelSubscription(user.id);
    setCancelling(false);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Subscription cancelled', description: 'Your plan will remain active until the end of the billing period.' });
      setCurrentSub(null);
    }
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 text-center">
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">Choose Your Plan</h1>
            <p className="mt-3 text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
              Unlock more features and grow your real estate business on Rwanda&apos;s leading property marketplace.
            </p>
            {currentPlan !== 'free' && (
              <Badge className="mt-4 bg-blue-500 text-white">
                Current plan: {PLANS.find((p) => p.id === currentPlan)?.name}
              </Badge>
            )}
          </div>
        </div>

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              const isCurrent = plan.id === currentPlan;
              const isUpgrade = PLANS.findIndex((p) => p.id === plan.id) > PLANS.findIndex((p) => p.id === currentPlan);
              return (
                <Card key={plan.id} className={`shadow-soft relative overflow-hidden ${plan.popular ? 'ring-2 ring-blue-500' : ''} ${plan.border}`}>
                  {plan.popular && (
                    <div className="absolute top-0 left-0 right-0 bg-blue-500 text-white text-center text-xs font-semibold py-1">
                      Most Popular
                    </div>
                  )}
                  <CardContent className={`p-8 ${plan.popular ? 'pt-12' : ''}`}>
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${plan.bg}`}>
                      <Icon className={`h-6 w-6 ${plan.color}`} />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{plan.description}</p>
                    <div className="mt-4 flex items-baseline gap-1">
                      {plan.price > 0 ? (
                        <>
                          <span className="text-sm text-slate-500">RWF</span>
                          <span className="text-3xl font-bold text-slate-900 dark:text-white">{plan.price.toLocaleString()}</span>
                          <span className="text-sm text-slate-500">{plan.period}</span>
                        </>
                      ) : (
                        <span className="text-3xl font-bold text-slate-900 dark:text-white">Free</span>
                      )}
                    </div>

                    <ul className="mt-6 space-y-3">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                          {f}
                        </li>
                      ))}
                      {plan.missing.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-slate-400 dark:text-slate-600">
                          <X className="h-4 w-4 mt-0.5 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-8">
                      {isCurrent ? (
                        <Button className="w-full" variant="outline" disabled>
                          Current Plan
                        </Button>
                      ) : isUpgrade || plan.id === 'free' ? (
                        <Button
                          className="w-full"
                          variant={plan.popular ? 'default' : 'outline'}
                          onClick={() => plan.id === 'free' ? handleCancel() : handleUpgrade(plan.id)}
                          disabled={upgrading === plan.id || cancelling}
                        >
                          {upgrading === plan.id || cancelling ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : plan.id === 'free' ? (
                            'Downgrade'
                          ) : (
                            <>
                              Upgrade to {plan.name}
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </>
                          )}
                        </Button>
                      ) : (
                        <Button className="w-full" variant="outline" disabled>
                          Contact Sales
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              All prices in Rwandan Francs (RWF). Subscriptions renew monthly. Cancel anytime.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
