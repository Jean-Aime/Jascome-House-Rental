'use client';

import { motion } from 'framer-motion';
import type { Testimonial } from '@/Frontend/types';
import { Star, Quote } from 'lucide-react';

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <section className="py-20 lg:py-24 bg-slate-50 dark:bg-slate-900/50">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Client Stories</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">What Our Users Say</h2>
          <p className="mt-4 text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Thousands of buyers, sellers, and renters trust our platform. Here are some of their stories.</p>
        </motion.div>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {testimonials.map((t, index) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.1 }} className="relative flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-soft">
              <Quote className="absolute top-4 right-4 h-8 w-8 text-slate-100 dark:text-slate-800" />
              <div className="flex items-center gap-1">{Array.from({ length: 5 }).map((_, i) => (<Star key={i} className={`h-4 w-4 ${i < t.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-slate-700'}`} />))}</div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">&ldquo;{t.content}&rdquo;</p>
              <div className="mt-6 flex items-center gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                <img src={t.avatar} alt={t.name} className="h-10 w-10 rounded-full object-cover" />
                <div><p className="text-sm font-semibold text-slate-900 dark:text-white">{t.name}</p><p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p></div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
