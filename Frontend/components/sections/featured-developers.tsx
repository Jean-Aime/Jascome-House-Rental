'use client';

import { motion } from 'framer-motion';
import type { Developer } from '@/Frontend/types';
import { Badge } from '@/Frontend/components/ui/badge';
import { CheckCircle2, Building2 } from 'lucide-react';

export function FeaturedDevelopers({ developers }: { developers: Developer[] }) {
  return (
    <section className="py-20 lg:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Building the Future</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">Featured Developers</h2>
          <p className="mt-4 text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Partner with Rwanda&apos;s leading property developers building tomorrow&apos;s communities.</p>
        </motion.div>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {developers.map((dev, index) => (
            <motion.div key={dev.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.1 }} className="group flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-soft transition-all duration-500 hover:shadow-elevated hover:-translate-y-1">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 to-slate-600"><Building2 className="h-6 w-6 text-white" /></div>
                {dev.verified && <Badge className="bg-blue-500 gap-1"><CheckCircle2 className="h-3 w-3" />Verified</Badge>}
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">{dev.name}</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{dev.description}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
                <span className="text-sm text-slate-500 dark:text-slate-400"><span className="font-semibold text-slate-900 dark:text-white">{dev.projectsCount}</span> projects</span>
                <a href={dev.website} className="text-sm font-medium text-accent hover:underline">Visit site</a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
