'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Building2, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { user, role, loading: authLoading, signIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (!authLoading && user && role) {
      const dashboardMap: Record<string, string> = {
        admin: '/admin',
        agent: '/agent',
        developer: '/developer',
      };
      router.replace(dashboardMap[role] ?? '/dashboard');
    }
  }, [user, role, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) { setError(error); }
    // signIn() already fetched the role and set the rp-role cookie,
    // so the useEffect watching `role` will handle the redirect.
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop)' }} />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-slate-900/50" />
        <div className="relative flex flex-col justify-between p-12 text-white w-full">
          <Link href="/" className="flex items-center gap-2.5"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600"><Building2 className="h-5 w-5 text-white" /></div><div><span className="font-display text-lg font-bold">Rwanda Prop</span><span className="block text-[10px] uppercase tracking-widest text-slate-400">Marketplace</span></div></Link>
          <div>
            <h2 className="font-display text-4xl font-bold leading-tight max-w-md">Welcome back to Rwanda&apos;s #1 property platform</h2>
            <p className="mt-4 text-slate-300 max-w-md">Sign in to manage your listings, messages, appointments, and more.</p>
            <div className="mt-8 flex gap-8"><div><p className="text-3xl font-bold text-emerald-400">1,247+</p><p className="text-sm text-slate-400">Properties</p></div><div><p className="text-3xl font-bold text-emerald-400">5,400+</p><p className="text-sm text-slate-400">Users</p></div><div><p className="text-3xl font-bold text-emerald-400">892+</p><p className="text-sm text-slate-400">Verified</p></div></div>
          </div>
          <p className="text-sm text-slate-400">&copy; {new Date().getFullYear()} Rwanda Digital Property Marketplace</p>
        </div>
      </div>
      <div className="flex w-full lg:w-1/2 items-center justify-center p-6 sm:p-12 bg-slate-50 dark:bg-slate-950">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8"><Link href="/" className="flex items-center gap-2.5"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-700"><Building2 className="h-5 w-5 text-white" /></div><span className="font-display text-lg font-bold">Rwanda Prop</span></Link></div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Sign In</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">Welcome back! Please enter your details.</p>
          {error && (
            <div className="rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
              {error.toLowerCase().includes('email not confirmed') || error.toLowerCase().includes('confirm') ? (
                <div className="space-y-2">
                  <p className="font-medium">Email not confirmed</p>
                  <p>Please check your inbox and click the confirmation link, or</p>
                  <Link href={`/confirm?email=${encodeURIComponent(email)}`} className="inline-flex items-center gap-1 font-semibold hover:underline">
                    resend confirmation email
                  </Link>
                </div>
              ) : error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div><Label htmlFor="email">Email Address</Label><div className="relative mt-2"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><Input id="email" type="email" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10" /></div></div>
            <div><div className="flex items-center justify-between"><Label htmlFor="password">Password</Label><Link href="/forgot-password" className="text-sm text-accent hover:underline">Forgot password?</Link></div><div className="relative mt-2"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><Input id="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" required value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 pr-10" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></div>
            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer"><input type="checkbox" className="rounded border-slate-300" />Remember me</label>
            <Button type="submit" className="w-full" size="lg" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}{!loading && <ArrowRight className="ml-2 h-4 w-4" />}</Button>
          </form>
          <div className="my-6 flex items-center gap-4"><Separator className="flex-1" /><span className="text-sm text-slate-400">or continue with</span><Separator className="flex-1" /></div>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="w-full"><svg className="mr-2 h-4 w-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>Google</Button>
            <Button variant="outline" className="w-full"><ShieldCheck className="mr-2 h-4 w-4" />OTP</Button>
          </div>
          <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">Don&apos;t have an account? <Link href="/register" className="font-semibold text-accent hover:underline">Get Started</Link></p>
        </div>
      </div>
    </div>
  );
}
