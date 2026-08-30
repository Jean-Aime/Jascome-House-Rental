'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { propertyTypes } from '@/data';
import { ArrowUpRight, ChevronLeft, ChevronRight, GripHorizontal } from 'lucide-react';

const largeTypes = propertyTypes.slice(0, 2);   // Apartment, House
const slideTypes = propertyTypes.slice(2);       // Villa, Land, Commercial, Office, Studio

function CategoryCard({
  type,
  isLarge,
  index,
}: {
  type: (typeof propertyTypes)[number];
  isLarge: boolean;
  index: number;
}) {
  return (
    <motion.div
      key={type.value}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.07 }}
      className={`group relative overflow-hidden rounded-3xl ${
        isLarge ? 'h-[280px] sm:h-[340px] lg:h-[400px]' : 'h-[280px] sm:h-[320px]'
      } min-w-[260px] snap-start`}
    >
      <Link href={`/buy?type=${type.value}`} className="absolute inset-0 z-10">
        <span className="sr-only">Browse {type.label}</span>
      </Link>

      {/* Background Image */}
      <img
        src={type.image}
        alt={`${type.label} properties`}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
      />

      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-colors duration-500 group-hover:from-black/90" />
      <div className="absolute inset-0 bg-accent/0 transition-colors duration-500 group-hover:bg-accent/10" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-6 z-20">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-medium text-white/50 uppercase tracking-wider">
              {type.count} listings
            </p>
            <h3
              className={`mt-1 font-display font-bold text-white ${
                isLarge ? 'text-2xl sm:text-3xl lg:text-4xl' : 'text-xl sm:text-2xl'
              }`}
            >
              {type.label}
            </h3>
          </div>

          {/* Arrow Badge */}
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm transition-all duration-300 group-hover:bg-accent group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-accent/30">
            <ArrowUpRight className="h-5 w-5 text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function PropertyCategories() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = 300;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="py-14 lg:py-18 bg-gradient-to-b from-white to-slate-50 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            Browse by Type
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
            Explore Property Categories
          </h2>
          <p className="mt-4 text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            Whether you&apos;re looking for a family home, an investment plot, or commercial space,
            we have verified listings across every category.
          </p>
        </motion.div>

        {/* Hero Row — 2 Large Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          {largeTypes.map((type, i) => (
            <CategoryCard key={type.value} type={type} isLarge index={i} />
          ))}
        </div>

        {/* Slide Row — Remaining Categories */}
        <div className="relative">
          {/* Slide indicators */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
              <GripHorizontal className="h-4 w-4" />
              <span className="text-xs font-medium uppercase tracking-wider">More categories</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => scroll('left')}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 transition-all hover:border-accent hover:text-accent hover:shadow-md hover:shadow-accent/10"
                aria-label="Scroll left"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => scroll('right')}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 transition-all hover:border-accent hover:text-accent hover:shadow-md hover:shadow-accent/10"
                aria-label="Scroll right"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Container */}
          <div
            ref={scrollRef}
            className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 scrollbar-hide"
          >
            {slideTypes.map((type, i) => (
              <div key={type.value} className="flex-shrink-0 w-[280px] sm:w-[300px]">
                <CategoryCard type={type} isLarge={false} index={i + 2} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
