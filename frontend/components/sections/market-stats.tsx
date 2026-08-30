'use client';

import { motion } from 'framer-motion';
import { Home, Users, Map, Building2, TrendingUp, Wallet } from 'lucide-react';

const stats = [
  { icon: Home, label: 'Properties Listed', value: '1,247+', color: 'text-emerald-500' },
  { icon: Users, label: 'Active Users', value: '5,400+', color: 'text-blue-500' },
  { icon: Map, label: 'Districts Covered', value: '30', color: 'text-amber-500' },
  { icon: Building2, label: 'Properties Sold', value: '342', color: 'text-purple-500' },
  { icon: TrendingUp, label: 'Avg. Days on Market', value: '45', color: 'text-rose-500' },
  { icon: Wallet, label: 'Total Value', value: '48B RWF', color: 'text-teal-500' },
];

export function MarketStats() {
  return (
    <section className="py-20 lg:py-24 bg-slate-900 dark:bg-slate-950 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="relative container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">Market Insights</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">Rwanda Real Estate by the Numbers</h2>
          <p className="mt-4 text-slate-400 max-w-2xl mx-auto">Real-time data from our platform showing the growth and health of Rwanda&apos;s property market.</p>
        </motion.div>
        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.08 }} className="group relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 p-6 transition-all hover:bg-white/10">
                <div className="flex items-center gap-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 ${stat.color}`}><Icon className="h-6 w-6" /></div>
                  <div><p className="text-2xl font-bold text-white lg:text-3xl">{stat.value}</p><p className="text-sm text-slate-400">{stat.label}</p></div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
