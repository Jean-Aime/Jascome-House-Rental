'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import type { Agent } from '@/Frontend/types';
import { Badge } from '@/Frontend/components/ui/badge';
import { Star, CheckCircle2 } from 'lucide-react';

export function VerifiedAgents({ agents }: { agents: Agent[] }) {
  const topAgents = agents.filter((a) => a.verified).slice(0, 4);
  return (
    <section className="py-20 lg:py-24 bg-slate-50 dark:bg-slate-900/50">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Trusted Professionals</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">Featured Verified Agents</h2>
          <p className="mt-4 text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Work with Rwanda&apos;s top real estate professionals, vetted and verified by our team.</p>
        </motion.div>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {topAgents.map((agent, index) => (
            <motion.div key={agent.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.1 }}>
              <Link href={`/agents`} className="group flex flex-col items-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center shadow-soft transition-all duration-500 hover:shadow-elevated hover:-translate-y-1">
                <div className="relative">
                  <div className="h-24 w-24 overflow-hidden rounded-full ring-4 ring-slate-100 dark:ring-slate-800 transition-all group-hover:ring-accent/20"><Image src={agent.avatar} alt={agent.name} width={96} height={96} className="object-cover" /></div>
                  {agent.verified && <div className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-blue-500 border-2 border-white dark:border-slate-900"><CheckCircle2 className="h-4 w-4 text-white" /></div>}
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">{agent.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{agent.agency}</p>
                <div className="mt-3 flex items-center gap-1"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /><span className="text-sm font-semibold text-slate-900 dark:text-white">{agent.rating}</span><span className="text-sm text-slate-400">({agent.reviewCount})</span></div>
                <div className="mt-4 flex flex-wrap justify-center gap-1.5">{agent.specialization.slice(0, 2).map((spec) => (<Badge key={spec} variant="secondary" className="text-xs font-normal">{spec}</Badge>))}</div>
                <div className="mt-4 w-full border-t border-slate-100 dark:border-slate-800 pt-3"><p className="text-sm text-slate-500 dark:text-slate-400"><span className="font-semibold text-slate-900 dark:text-white">{agent.listingsCount}</span> active listings</p></div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
