import Link from 'next/link';
import { Building2, Home, Search, ArrowLeft } from 'lucide-react';
import { Button } from '@/Frontend/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* Icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 mb-6">
          <Building2 className="h-10 w-10 text-slate-400 dark:text-slate-500" />
        </div>

        {/* Error Code */}
        <p className="text-7xl font-display font-bold text-slate-200 dark:text-slate-800">404</p>

        {/* Message */}
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
          Page not found
        </h1>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          The property page you&apos;re looking for doesn&apos;t exist or may have been moved.
          Let&apos;s get you back on track.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/buy">
              <Search className="mr-2 h-4 w-4" />
              Browse Properties
            </Link>
          </Button>
        </div>

        {/* Quick Links */}
        <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-400 mb-3">Quick Links</p>
          <div className="flex items-center justify-center gap-4 text-xs text-slate-500">
            <Link href="/buy" className="hover:text-slate-900 dark:hover:text-white transition-colors">Buy</Link>
            <Link href="/rent" className="hover:text-slate-900 dark:hover:text-white transition-colors">Rent</Link>
            <Link href="/agents" className="hover:text-slate-900 dark:hover:text-white transition-colors">Agents</Link>
            <Link href="/developers" className="hover:text-slate-900 dark:hover:text-white transition-colors">Developers</Link>
            <Link href="/contact" className="hover:text-slate-900 dark:hover:text-white transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
