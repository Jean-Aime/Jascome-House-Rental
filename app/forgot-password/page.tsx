'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/Backend/supabase';
import { Button } from '@/Frontend/components/ui/button';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Building2, Mail, ArrowLeft, CheckCircle2, Loader2, KeyRound } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/reset-password`,
    });

    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-700">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Rwanda Prop
            </span>
          </Link>
        </div>

        <Card className="shadow-soft">
          <CardContent className="p-6 lg:p-8">
            {sent ? (
              /* Success state */
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/10">
                  <CheckCircle2 className="h-7 w-7 text-emerald-500" />
                </div>
                <h1 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Check your email
                </h1>
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  We&apos;ve sent a password reset link to{' '}
                  <span className="font-medium text-slate-900 dark:text-white">{email}</span>.
                  Follow the link to set a new password.
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Didn&apos;t receive it? Check your spam folder or{' '}
                  <button
                    onClick={() => { setSent(false); setEmail(''); }}
                    className="text-accent hover:underline"
                  >
                    try again
                  </button>.
                </p>
                <Button asChild className="mt-6 w-full" size="lg">
                  <Link href="/login">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Sign In
                  </Link>
                </Button>
              </div>
            ) : (
              /* Form state */
              <>
                <div className="text-center mb-6">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10">
                    <KeyRound className="h-7 w-7 text-accent" />
                  </div>
                  <h1 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    Forgot your password?
                  </h1>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    Enter your email and we&apos;ll send you a link to reset your password.
                  </p>
                </div>

                {error && (
                  <div className="mb-4 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative mt-2">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full" size="lg" disabled={loading}>
                    {loading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    {loading ? 'Sending reset link...' : 'Send Reset Link'}
                  </Button>
                </form>

                <div className="mt-6 text-center">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Sign In
                  </Link>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-semibold text-accent hover:underline">
            Sign up free
          </Link>
        </p>
      </div>
    </div>
  );
}
