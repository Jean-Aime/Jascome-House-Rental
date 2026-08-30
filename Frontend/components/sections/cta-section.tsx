'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/Frontend/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';

export function CTASection() {
  return (
    <section className="py-20 lg:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-10 lg:p-16">
          <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="relative flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-sm text-white"><Sparkles className="h-4 w-4 text-emerald-400" />Start your property journey today</div>
            <h2 className="mt-6 font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl max-w-3xl">Ready to Find or List Your Property?</h2>
            <p className="mt-5 text-lg text-slate-300 max-w-2xl">Join thousands of satisfied users who have found their dream homes and successful investments through our verified platform.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="shadow-float" asChild><Link href="/register">Get Started Free<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
              <Button size="lg" variant="outline" className="bg-white/5 border-white/20 text-white hover:bg-white/10 hover:text-white" asChild><Link href="/sell">List Your Property</Link></Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
