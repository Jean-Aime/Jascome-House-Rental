'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/utils';
import { formatPrice, formatNumber } from '@/utils';
import type { Property } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Heart, BedDouble, Bath, Maximize, MapPin, Eye, CheckCircle2, Home } from 'lucide-react';

export function PropertyCard({ property, className, priority }: { property: Property; className?: string; priority?: boolean }) {
  const [liked, setLiked] = useState(false);
  return (
    <Link href={`/property/${property.slug}`} className={cn('group relative flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-soft transition-all duration-500 ease-smooth hover:shadow-float hover:-translate-y-1', className)}>
      <div className="relative aspect-[4/3] overflow-hidden">
        {property.images[0]?.url ? (
          <Image src={property.images[0].url} alt={property.images[0].alt ?? property.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-110" priority={priority} />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700">
            <Home className="h-12 w-12 text-slate-300 dark:text-slate-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <Badge variant="secondary" className={cn('backdrop-blur-md border-none text-xs font-semibold', property.status === 'for-sale' ? 'bg-white/90 text-slate-900' : 'bg-emerald-500/90 text-white')}>{property.status === 'for-sale' ? 'For Sale' : 'For Rent'}</Badge>
          {property.verified && <Badge className="backdrop-blur-md bg-blue-500/90 border-none text-xs font-semibold text-white gap-1"><CheckCircle2 className="h-3 w-3" />Verified</Badge>}
          {property.featured && <Badge className="backdrop-blur-md bg-amber-500/90 border-none text-xs font-semibold text-white">Featured</Badge>}
        </div>
        <button onClick={(e) => { e.preventDefault(); setLiked(!liked); }} className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 backdrop-blur-md transition-all hover:scale-110 active:scale-95" aria-label="Save property">
          <Heart className={cn('h-4 w-4 transition-colors', liked ? 'fill-red-500 text-red-500' : 'text-slate-600')} />
        </button>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="text-lg font-bold text-white drop-shadow-lg">{formatPrice(property.price, property.currency)}{property.status === 'for-rent' && <span className="text-xs font-medium text-white/80">/month</span>}</span>
          <span className="flex items-center gap-1 rounded-full bg-black/30 backdrop-blur-md px-2.5 py-1 text-xs text-white"><Eye className="h-3 w-3" />{formatNumber(property.views)}</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-base font-semibold leading-snug text-slate-900 dark:text-white line-clamp-2 group-hover:text-accent transition-colors">{property.title}</h3>
        <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400"><MapPin className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{property.sector}, {property.district}</span></div>
        <div className="mt-4 flex items-center gap-4 border-t border-slate-100 dark:border-slate-800 pt-3 text-sm text-slate-600 dark:text-slate-300">
          {property.bedrooms > 0 && <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-slate-400" />{property.bedrooms} Beds</span>}
          {property.bathrooms > 0 && <span className="flex items-center gap-1.5"><Bath className="h-4 w-4 text-slate-400" />{property.bathrooms} Baths</span>}
          {property.landSize > 0 && <span className="flex items-center gap-1.5"><Maximize className="h-4 w-4 text-slate-400" />{property.landSize} m²</span>}
        </div>
      </div>
    </Link>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-soft">
      <div className="aspect-[4/3] animate-pulse bg-slate-200 dark:bg-slate-800" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="flex gap-4 pt-2"><div className="h-3 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" /><div className="h-3 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" /><div className="h-3 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" /></div>
      </div>
    </div>
  );
}
