import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

let _client: SupabaseClient | null = null;

function createOrGetClient(): SupabaseClient | null {
  if (_client) return _client;
  if (!supabaseUrl || !supabaseAnonKey) return null;
  try {
    _client = createClient(supabaseUrl, supabaseAnonKey);
    return _client;
  } catch {
    return null;
  }
}

/**
 * Lazy-initialized Supabase client.
 * Returns null if env vars are not configured.
 */
export function getSupabase(): SupabaseClient | null {
  return createOrGetClient();
}

// Named export — safe to import at module level without crashing
export const supabase: SupabaseClient = (() => {
  if (supabaseUrl && supabaseAnonKey) {
    try {
      return createClient(supabaseUrl, supabaseAnonKey);
    } catch {
      // Fall through to no-op
    }
  }
  // No-op stub that swallows all chained calls
  const noop: any = () => noop;
  noop.then = () => Promise.resolve({ data: null, error: null });
  noop.auth = { getUser: async () => ({ data: { user: null }, error: null }), getSession: async () => ({ data: { session: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }), signInWithPassword: async () => ({ error: null }), signUp: async () => ({ error: null }), signOut: async () => {} };
  return noop;
})();
