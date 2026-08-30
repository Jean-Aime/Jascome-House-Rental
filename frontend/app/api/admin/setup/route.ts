import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * POST /api/admin/setup
 * Creates admin + agent users in one shot.
 * Use the SUPABASE_SERVICE_ROLE_KEY to bypass RLS.
 *
 * Call it once: POST /api/admin/setup
 */
export async function POST() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return NextResponse.json(
      { error: 'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env' },
      { status: 500 },
    );
  }

  // Use service role to bypass RLS
  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });

  const users = [
    { email: 'admin@rwandaprop.rw', password: 'Admin123!', name: 'Admin User', phone: '+250 788 000 000', role: 'admin' },
    { email: 'agent@rwandaprop.rw', password: 'Agent123!', name: 'Claudine Mukamana', phone: '+250 788 123 456', role: 'agent' },
  ];

  const results = [];

  for (const u of users) {
    // 1. Create auth user
    const { data: authUser, error: authErr } = await admin.auth.admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true, // skip email verification
    });

    if (authErr && !authErr.message?.includes('already registered')) {
      results.push({ email: u.email, step: 'auth', error: authErr.message });
      continue;
    }

    const userId = authUser?.user?.id;
    if (!userId) {
      results.push({ email: u.email, step: 'auth', error: 'User already exists or no ID returned' });
      // Try to find existing user
      const { data: existing } = await admin.auth.admin.listUsers();
      const found = existing?.users?.find((eu) => eu.email === u.email);
      if (found) {
        // Upsert profile
        const { error: profErr } = await admin.from('profiles').upsert({
          id: found.id,
          full_name: u.name,
          email: u.email,
          phone: u.phone,
          role: u.role,
          verified: true,
        }, { onConflict: 'id' });
        results.push({ email: u.email, step: 'profile', status: profErr ? profErr.message : 'OK (existing user)' });
      }
      continue;
    }

    // 2. Create profile
    const { error: profErr } = await admin.from('profiles').upsert({
      id: userId,
      full_name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      verified: true,
    }, { onConflict: 'id' });

    results.push({
      email: u.email,
      userId,
      role: u.role,
      step: 'done',
      error: profErr ? profErr.message : null,
    });
  }

  return NextResponse.json({
    message: 'Admin setup complete. You can now login.',
    credentials: {
      admin: { email: 'admin@rwandaprop.rw', password: 'Admin123!' },
      agent: { email: 'agent@rwandaprop.rw', password: 'Agent123!' },
    },
    results,
  });
}
