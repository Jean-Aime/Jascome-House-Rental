'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/Frontend/components/ui/button';
import { Input } from '@/Frontend/components/ui/input';
import { Search, TrendingUp, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const stats = [
  { icon: TrendingUp, label: 'Properties Listed', value: '1,247+' },
  { icon: Users, label: 'Active Users', value: '5,400+' },
  { icon: ShieldCheck, label: 'Verified Listings', value: '892+' },
];

export function HeroSection() {
  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop)' }} />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-slate-900/60 to-slate-900/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
      </div>
      <div className="relative container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-sm text-white">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />Rwanda&apos;s #1 Verified Property Platform
          </div>
          <h1 className="mt-6 font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">Find Your Dream Home in <span className="text-gradient-accent">Rwanda</span></h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-200">Discover verified properties for sale and rent across Kigali and beyond. Connect with trusted agents, schedule viewings, and make confident decisions.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }} className="mt-8 max-w-5xl">
          <HeroSearch />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }} className="mt-10 flex flex-wrap gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20"><Icon className="h-5 w-5 text-emerald-400" /></div>
                <div><p className="text-xl font-bold text-white">{stat.value}</p><p className="text-xs text-slate-300">{stat.label}</p></div>
              </div>
            );
          })}
        </motion.div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white dark:from-slate-950 to-transparent" />
    </section>
  );
}

function HeroSearch() {
  const [query, setQuery] = useState('');
  const router = useRouter();
  const handleSearch = () => {
    if (query.trim()) router.push(`/buy?q=${encodeURIComponent(query.trim())}`);
    else router.push('/buy');
  };
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-white/20 p-2 shadow-elevated">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
        <Input
          placeholder="Search by location, property type, or keyword..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="pl-10 h-12 border-0 bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      </div>
      <Button size="lg" className="h-12 px-6" onClick={handleSearch}>Search</Button>
      <Button size="lg" variant="outline" className="h-12 px-4" asChild>
        <Link href="/sell">Sell</Link>
      </Button>
    </div>
  );
}
