import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/stripe/subscription?userId=xxx
 *   Returns the user's current active subscription.
 *
 * PATCH /api/stripe/subscription
 *   Body: { userId, action: 'cancel' }
 *   Cancels the user's active subscription.
 */
export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get('userId');
  if (!userId) {
    return NextResponse.json({ error: 'userId is required' }, { status: 400 });
  }

  const { createClient } = await import('@supabase/supabase-js');
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  );

  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ subscription: data });
}

export async function PATCH(req: NextRequest) {
  try {
    const { userId, action } = await req.json();

    if (!userId || action !== 'cancel') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY;

    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
      process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
    );

    // Find active subscription
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'active')
      .maybeSingle();

    if (!sub) {
      return NextResponse.json({ error: 'No active subscription found' }, { status: 404 });
    }

    // If Stripe is configured, cancel via Stripe API
    if (stripeKey && sub.stripe_subscription_id) {
      const Stripe = (await import('stripe')).default;
      const stripe = new Stripe(stripeKey);
      await stripe.subscriptions.cancel(sub.stripe_subscription_id);
    }

    // Update local record
    await supabase
      .from('subscriptions')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', sub.id);

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
