'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { locations } from '@/Backend/data';
import { MapPin } from 'lucide-react';

export function PopularLocations() {
  return (
    <section className="py-20 lg:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Explore Areas</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">Popular Locations in Rwanda</h2>
          <p className="mt-4 text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Discover properties in Rwanda&apos;s most sought-after neighborhoods and districts.</p>
        </motion.div>
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {locations.map((location, index) => (
            <motion.div key={location.id} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.08 }} className={index === 0 || index === 3 ? 'lg:col-span-2' : ''}>
              <Link href={`/buy?district=${location.district}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl">
                <Image src={location.image} alt={location.name} fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="font-display text-lg font-semibold text-white">{location.name}</h3>
                  <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-300"><MapPin className="h-3.5 w-3.5" />{location.propertyCount} properties</div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
