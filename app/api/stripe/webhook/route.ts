import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/stripe/webhook
 *
 * Handles Stripe webhook events for subscription lifecycle:
 *   - checkout.session.completed  → activate subscription
 *   - customer.subscription.updated → sync plan changes
 *   - customer.subscription.deleted → mark cancelled
 *   - invoice.payment_failed → mark past_due
 *
 * In local mode this endpoint returns 200 (no-op) so the app
 * still works without Stripe configured.
 */
export async function POST(req: NextRequest) {
  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  // ── Local / pre-Stripe mode: no-op ─────────────────────────────────────
  if (!stripeSecret || !webhookSecret) {
    return NextResponse.json({ received: true, mode: 'local' });
  }

  // ── Stripe mode: verify signature and process events ───────────────────
  const Stripe = (await import('stripe')).default;
  const stripe = new Stripe(stripeSecret);
  const { createClient } = await import('@supabase/supabase-js');
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  );

  const body = await req.text();
  const sig = req.headers.get('stripe-signature');
  if (!sig) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Webhook verification failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as { metadata?: { userId?: string; planId?: string }; subscription?: string };
      const userId = session.metadata?.userId;
      const planId = session.metadata?.planId;
      if (userId && planId) {
        const expiresAt = new Date();
        expiresAt.setMonth(expiresAt.getMonth() + 1);
        await supabase.from('subscriptions').insert({
          user_id: userId,
          plan_id: planId,
          status: 'active',
          amount: planId === 'pro' ? 25000 : 75000,
          currency: 'RWF',
          stripe_subscription_id: session.subscription ?? null,
          expires_at: expiresAt.toISOString(),
        });
      }
      break;
    }

    case 'customer.subscription.updated': {
      const sub = event.data.object as { id: string; status: string };
      const statusMap: Record<string, string> = {
        active: 'active',
        past_due: 'past_due',
        canceled: 'cancelled',
        unpaid: 'past_due',
      };
      await supabase
        .from('subscriptions')
        .update({ status: statusMap[sub.status] ?? 'active', updated_at: new Date().toISOString() })
        .eq('stripe_subscription_id', sub.id);
      break;
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as { id: string };
      await supabase
        .from('subscriptions')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('stripe_subscription_id', sub.id);
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as { subscription?: string };
      if (invoice.subscription) {
        await supabase
          .from('subscriptions')
          .update({ status: 'past_due', updated_at: new Date().toISOString() })
          .eq('stripe_subscription_id', invoice.subscription);
      }
      break;
    }

    default:
      // Unhandled event type — ignore
      break;
  }

  return NextResponse.json({ received: true });
}
