'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/supabase';

export type UserRole = 'buyer' | 'agent' | 'developer' | 'admin' | 'seeker' | null;

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  role: UserRole;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string, role: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  role: null,
  signIn: async () => ({ error: 'Not implemented' }),
  signUp: async () => ({ error: 'Not implemented' }),
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<UserRole>(null);

  // Fetch the user's role from the profiles table
  const fetchRole = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();
    const userRole = (data?.role as UserRole) ?? 'buyer';
    setRole(userRole);
    // Set a cookie so middleware can read the role server-side
    document.cookie = `rp-role=${userRole}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) fetchRole(session.user.id);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) fetchRole(session.user.id);
      else setRole(null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const MAX_RETRIES = 3;
    let lastError: string | null = null;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (!error) {
        // Immediately fetch role and set the cookie BEFORE returning.
        // This ensures the rp-role cookie is available for middleware
        // before any navigation occurs.
        const { data: { user: freshUser } } = await supabase.auth.getUser();
        if (freshUser?.id) {
          const { data } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', freshUser.id)
            .maybeSingle();
          const userRole = (data?.role as UserRole) ?? 'buyer';
          setRole(userRole);
          document.cookie = `rp-role=${userRole}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
        }
        return { error: null };
      }

      lastError = error.message;

      // 500 = Supabase server error — retry with backoff
      if ((error as any).status === 500 && attempt < MAX_RETRIES - 1) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        continue;
      }

      // Other errors — don't retry
      break;
    }

    // Friendly message for persistent 500 errors
    if (lastError?.includes('Database error') || lastError?.includes('500')) {
      return { error: 'Server temporarily unavailable. Please try again in a moment.' };
    }
    return { error: lastError ?? 'Sign in failed' };
  };

  const signUp = async (email: string, password: string, fullName: string, role: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
        },
      },
    });
    // Profile + role rows are created by the on_auth_user_created trigger
    // No manual insert needed here
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    // Clear role cookie on sign out
    document.cookie = 'rp-role=; path=/; max-age=0';
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, role, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
