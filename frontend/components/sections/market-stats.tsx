'use client';

import { motion } from 'framer-motion';
import { Home, Users, MapPin, Building2, TrendingUp, Wallet } from 'lucide-react';

const stats = [
  { icon: Home, label: 'Properties Listed', value: '1,247+', accent: 'from-emerald-400 to-teal-500' },
  { icon: Users, label: 'Active Users', value: '5,400+', accent: 'from-blue-400 to-indigo-500' },
  { icon: MapPin, label: 'Districts Covered', value: '30', accent: 'from-amber-400 to-orange-500' },
  { icon: Building2, label: 'Properties Sold', value: '342', accent: 'from-purple-400 to-violet-500' },
  { icon: TrendingUp, label: 'Avg. Days on Market', value: '45', accent: 'from-rose-400 to-pink-500' },
  { icon: Wallet, label: 'Total Value', value: '48B RWF', accent: 'from-cyan-400 to-sky-500' },
];

export function MarketStats() {
  return (
    <section className="py-14 lg:py-18 relative overflow-hidden bg-slate-950">
      {/* Ambient glow blobs */}
      <div className="absolute -top-32 -left-32 h-80 w-80 rounded-full bg-emerald-500/8 blur-[120px]" />
      <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-blue-500/8 blur-[120px]" />

      <div className="relative container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-400">
            <TrendingUp className="h-3.5 w-3.5" />
            Market Insights
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Rwanda Real Estate<br className="hidden sm:block" /> by the Numbers
          </h2>
          <p className="mt-4 text-base text-slate-400 max-w-xl mx-auto">
            Real-time data from our platform showing the growth and health of Rwanda&apos;s property market.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.06 }}
                className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.03] p-5 sm:p-6 backdrop-blur-sm transition-all duration-300 hover:border-white/[0.12] hover:bg-white/[0.06]"
              >
                {/* Top accent line */}
                <div className={`absolute top-0 left-6 right-6 h-px bg-gradient-to-r opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${stat.accent}`} />

                <div className="flex items-start gap-4">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${stat.accent} shadow-lg`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-400">
                      {stat.label}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
