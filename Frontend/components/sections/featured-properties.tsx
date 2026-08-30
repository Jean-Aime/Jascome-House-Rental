'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { PropertyCard } from '@/Frontend/components/site/property-card';
import { Button } from '@/Frontend/components/ui/button';
import { ArrowRight } from 'lucide-react';
import type { Property } from '@/Frontend/types';

export function FeaturedProperties({ properties, title = 'Featured Properties', subtitle = 'Hand-picked premium listings from our verified agents across Rwanda', viewAllHref = '/buy?filter=featured' }: { properties: Property[]; title?: string; subtitle?: string; viewAllHref?: string }) {
  return (
    <section className="py-20 lg:py-24 bg-slate-50 dark:bg-slate-900/50">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-accent">Premium Selection</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">{title}</h2>
            <p className="mt-4 text-slate-500 dark:text-slate-400 max-w-2xl">{subtitle}</p>
          </div>
          <Button variant="outline" asChild><Link href={viewAllHref}>View All<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
        </motion.div>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((property, index) => (
            <motion.div key={property.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.1 }}>
              <PropertyCard property={property} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
