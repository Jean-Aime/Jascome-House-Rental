'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { supabase } from '@/supabase';
import { Building2, Loader2, Lock } from 'lucide-react';

interface RouteGuardProps {
  children: ReactNode;
  requireRole?: 'admin' | 'agent' | 'developer' | 'buyer' | 'seeker';
}

export function RouteGuard({ children, requireRole }: RouteGuardProps) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [checkingRole, setCheckingRole] = useState(true);
  const [roleDenied, setRoleDenied] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (requireRole) {
      supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (data?.role !== requireRole) {
            setRoleDenied(true);
            setCheckingRole(false);
          } else {
            setCheckingRole(false);
          }
        });
    } else {
      setCheckingRole(false);
    }
  }, [user, loading, router, requireRole]);

  if (loading || (requireRole && checkingRole)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <Loader2 className="h-8 w-8 text-slate-400 animate-spin mx-auto" />
          <p className="mt-4 text-sm text-slate-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <Lock className="h-8 w-8 text-slate-400 mx-auto" />
          <p className="mt-4 text-sm text-slate-500">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  if (roleDenied) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center max-w-md px-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-500/10 mx-auto">
            <Lock className="h-8 w-8 text-rose-500" />
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold text-slate-900 dark:text-white">Access Denied</h1>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">You need administrator privileges to access this area.</p>
          <button onClick={() => router.push('/dashboard')} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-sm font-medium text-white dark:text-slate-900 hover:opacity-90 transition-opacity">
            <Building2 className="h-4 w-4" />Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
