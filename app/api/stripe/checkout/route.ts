import { NextRequest, NextResponse } from 'next/server';

// Stripe will be configured later — these are the plan definitions
const PLANS = {
  free: { name: 'Free', price: 0, stripePriceId: null },
  pro: { name: 'Professional', price: 25000, stripePriceId: process.env.STRIPE_PRO_PRICE_ID ?? '' },
  enterprise: { name: 'Enterprise', price: 75000, stripePriceId: process.env.STRIPE_ENTERPRISE_PRICE_ID ?? '' },
} as const;

/**
 * POST /api/stripe/checkout
 * Body: { planId: 'pro' | 'enterprise', userId: string }
 *
 * When Stripe is configured:
 *   - Creates a Stripe Checkout Session
 *   - Returns { url: session.url } for client redirect
 *
 * Local / pre-Stripe mode:
 *   - Directly creates a subscription record in Supabase
 *   - Returns { url: null, subscription } so the UI can handle it
 */
export async function POST(req: NextRequest) {
  try {
    const { planId, userId } = await req.json();

    if (!planId || !userId) {
      return NextResponse.json({ error: 'planId and userId are required' }, { status: 400 });
    }

    if (planId !== 'pro' && planId !== 'enterprise') {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    const plan = PLANS[planId as keyof typeof PLANS];
    const stripeKey = process.env.STRIPE_SECRET_KEY;

    // ── Stripe mode: redirect to Stripe Checkout ──────────────────────────
    if (stripeKey && plan.stripePriceId) {
      const Stripe = (await import('stripe')).default;
      const stripe = new Stripe(stripeKey);
      const origin = req.headers.get('origin') || 'http://localhost:3000';

      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [{ price: plan.stripePriceId, quantity: 1 }],
        success_url: `${origin}/dashboard/settings?upgraded=true`,
        cancel_url: `${origin}/dashboard/settings?cancelled=true`,
        metadata: { userId, planId },
      });

      return NextResponse.json({ url: session.url, sessionId: session.id });
    }

    // ── Local / pre-Stripe mode: mock subscription ────────────────────────
    // Create a subscription record directly so the UI can be tested locally
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
      process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
    );

    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + 1);

    const { data: existingSub } = await supabase
      .from('subscriptions')
      .select('id')
      .eq('user_id', userId)
      .eq('status', 'active')
      .maybeSingle();

    // Cancel existing active subscription if upgrading
    if (existingSub) {
      await supabase
        .from('subscriptions')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('id', existingSub.id);
    }

    const { data: subscription, error } = await supabase
      .from('subscriptions')
      .insert({
        user_id: userId,
        plan_id: planId,
        status: 'active',
        amount: plan.price,
        currency: 'RWF',
        payment_method: 'local_test',
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Send subscription upgraded email (non-blocking)
    try {
      const { data: profile } = await supabase
        .from('profiles').select('full_name, email').eq('id', userId).maybeSingle();
      if (profile?.email) {
        const planNames: Record<string, string> = { pro: 'Professional', enterprise: 'Enterprise' };
        await fetch(`${req.headers.get('origin') || 'http://localhost:3000'}/api/emails/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'subscription_upgraded',
            to: profile.email,
            name: profile.full_name ?? 'there',
            planName: planNames[planId] ?? planId,
          }),
        });
      }
    } catch {
      // Don't let email failure block checkout
    }

    return NextResponse.json({ url: null, subscription });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
