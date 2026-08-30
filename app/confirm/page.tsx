'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Building2, Mail, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
import { Button } from '@/Frontend/components/ui/button';
import { useState } from 'react';
import { supabase } from '@/Backend/supabase';

export default function ConfirmPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  const handleResend = async () => {
    if (!email) return;
    setResending(true);
    await supabase.auth.resend({ type: 'signup', email });
    setResending(false);
    setResent(true);
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden bg-slate-900">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: "url(https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/95 via-slate-900/85 to-slate-900/95" />
        <div className="relative flex flex-col justify-between p-12 text-white w-full">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-display text-lg font-bold">Rwanda Prop</span>
              <span className="block text-[10px] uppercase tracking-[0.2em] text-emerald-400/80 font-medium">Marketplace</span>
            </div>
          </Link>
          <div>
            <h2 className="font-display text-4xl font-bold leading-tight max-w-md">
              One more step to go
            </h2>
            <p className="mt-4 text-slate-300 max-w-md">
              Confirm your email address to activate your account and start using Rwanda Prop.
            </p>
          </div>
          <p className="text-sm text-slate-500">&copy; {new Date().getFullYear()} Rwanda Digital Property Marketplace</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex w-full lg:w-[55%] items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md text-center">
          {/* Mobile logo */}
          <div className="lg:hidden mb-10">
            <Link href="/" className="flex items-center justify-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 shadow-md">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <span className="font-display text-lg font-bold text-slate-900">Rwanda Prop</span>
            </Link>
          </div>

          {/* Icon */}
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-100 mb-6">
            <Mail className="h-10 w-10 text-emerald-600" />
          </div>

          <h1 className="font-display text-2xl font-bold text-slate-900">
            Check your email
          </h1>
          <p className="mt-3 text-[15px] text-slate-500 leading-relaxed">
            We sent a confirmation link to
          </p>
          {email && (
            <p className="mt-1 text-[15px] font-semibold text-slate-900 break-all">
              {email}
            </p>
          )}
          <p className="mt-3 text-sm text-slate-400">
            Click the link in the email to verify your account. If you don&apos;t see it, check your spam folder.
          </p>

          {/* Resend */}
          <div className="mt-8 space-y-3">
            <Button
              variant="outline"
              size="lg"
              className="w-full rounded-xl"
              onClick={handleResend}
              disabled={resending || !email}
            >
              {resending ? (
                <><RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Sending...</>
              ) : resent ? (
                <><CheckCircle2 className="mr-2 h-4 w-4 text-emerald-500" /> Email resent!</>
              ) : (
                <><RefreshCw className="mr-2 h-4 w-4" /> Resend confirmation email</>
              )}
            </Button>

            <Link href="/login" className="flex items-center justify-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors py-2">
              Back to sign in
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
