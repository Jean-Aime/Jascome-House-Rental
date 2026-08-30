'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { propertyTypes } from '@/Backend/data';
import { Building2, Home, Castle, Map, Store, Briefcase, DoorOpen, ArrowRight } from 'lucide-react';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = { Building2, Home, Castle, Map, Store, Briefcase, DoorOpen };

export function PropertyCategories() {
  return (
    <section className="py-20 lg:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Browse by Type</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">Explore Property Categories</h2>
          <p className="mt-4 text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Whether you&apos;re looking for a family home, an investment plot, or commercial space, we have verified listings across every category.</p>
        </motion.div>
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {propertyTypes.map((type, index) => {
            const Icon = iconMap[type.icon] ?? Home;
            return (
              <motion.div key={type.value} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.08 }}>
                <Link href={`/buy?type=${type.value}`} className="group relative flex flex-col items-center justify-center gap-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-soft transition-all duration-500 hover:shadow-elevated hover:-translate-y-1 hover:border-accent/30">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 transition-colors group-hover:bg-accent/10"><Icon className="h-7 w-7 text-slate-600 dark:text-slate-300 transition-colors group-hover:text-accent" /></div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{type.label}</span>
                  <ArrowRight className="h-4 w-4 text-slate-300 opacity-0 transition-all group-hover:opacity-100 group-hover:text-accent" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
