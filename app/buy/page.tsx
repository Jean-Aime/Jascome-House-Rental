'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { PropertyCard } from '@/Frontend/components/site/property-card';
import { Button } from '@/Frontend/components/ui/button';
import { Badge } from '@/Frontend/components/ui/badge';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Slider } from '@/Frontend/components/ui/slider';
import { Switch } from '@/Frontend/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Frontend/components/ui/select';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/Frontend/components/ui/sheet';
import { propertyTypes, districts } from '@/Backend/data';
import { formatPrice } from '@/Frontend/utils';
import { fetchPropertiesPaginated } from '@/Backend/queries';
import type { Property } from '@/Frontend/types';
import { Pagination } from '@/Frontend/components/ui/pagination';
import { SlidersHorizontal, Map as MapIcon, LayoutGrid, X, Search, Home, Loader2 } from 'lucide-react';
import dynamic from 'next/dynamic';
const PropertyMap = dynamic(() => import('@/Frontend/components/map/property-map'), { ssr: false, loading: () => <div className="h-[600px] rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" /> });

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'featured', label: 'Featured First' },
];

export default function BuyPage() {
  const searchParams = useSearchParams();
  const [view, setView] = useState<'grid' | 'map'>('grid');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    query: searchParams.get('q') ?? '',
    district: searchParams.get('district') ?? '',
    type: searchParams.get('type') ?? '',
    minPrice: 0, maxPrice: 2000000000,
    bedrooms: 0,
  });

  // Server-side fetch whenever filters or page change
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchPropertiesPaginated({
      status: 'for-sale',
      district: filters.district || undefined,
      type: filters.type || undefined,
      search: filters.query || undefined,
      minPrice: filters.minPrice > 0 ? filters.minPrice : undefined,
      maxPrice: filters.maxPrice < 2000000000 ? filters.maxPrice : undefined,
      bedrooms: filters.bedrooms > 0 ? filters.bedrooms : undefined,
      page,
      pageSize: PAGE_SIZE,
    }).then(({ properties: data, total: t, totalPages: tp }) => {
      if (!cancelled) {
        setProperties(data);
        setTotal(t);
        setTotalPages(tp);
        setLoading(false);
      }
    });

    return () => { cancelled = true; };
  }, [page, filters.district, filters.type, filters.query, filters.minPrice, filters.maxPrice, filters.bedrooms]);

  const updateFilter = (key: string, value: unknown) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ query: '', district: '', type: '', minPrice: 0, maxPrice: 2000000000, bedrooms: 0 });
    setPage(1);
  };

  const activeFilterCount = [filters.district, filters.type, filters.bedrooms > 0 ? 'bed' : '', filters.minPrice > 0 ? 'min' : '', filters.maxPrice < 2000000000 ? 'max' : ''].filter(Boolean).length;

  const FilterContent = () => (
    <div className="space-y-6">
      <div><Label className="text-sm font-semibold">Search</Label><div className="relative mt-2"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><Input placeholder="Keyword..." value={filters.query} onChange={(e) => updateFilter('query', e.target.value)} className="pl-10" /></div></div>
      <div><Label className="text-sm font-semibold">Location</Label><Select value={filters.district || 'all'} onValueChange={(v) => updateFilter('district', v === 'all' ? '' : v)}><SelectTrigger className="mt-2"><SelectValue placeholder="All Districts" /></SelectTrigger><SelectContent><SelectItem value="all">All Districts</SelectItem>{districts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select></div>
      <div><Label className="text-sm font-semibold">Property Type</Label><Select value={filters.type || 'all'} onValueChange={(v) => updateFilter('type', v === 'all' ? '' : v)}><SelectTrigger className="mt-2"><SelectValue placeholder="All Types" /></SelectTrigger><SelectContent><SelectItem value="all">All Types</SelectItem>{propertyTypes.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent></Select></div>
      <div><Label className="text-sm font-semibold">Price Range: {formatPrice(filters.minPrice)} - {formatPrice(filters.maxPrice)}</Label><div className="mt-4 px-2"><Slider defaultValue={[filters.minPrice, filters.maxPrice]} max={2000000000} min={0} step={10000000} onValueChange={(v) => { updateFilter('minPrice', v[0]); updateFilter('maxPrice', v[1]); }} className="mt-2" /></div></div>
      <div><Label className="text-sm font-semibold">Bedrooms</Label><Select value={String(filters.bedrooms)} onValueChange={(v) => updateFilter('bedrooms', Number(v))}><SelectTrigger className="mt-2"><SelectValue /></SelectTrigger><SelectContent>{[0, 1, 2, 3, 4, 5].map((n) => <SelectItem key={n} value={String(n)}>{n === 0 ? 'Any' : `${n}+`}</SelectItem>)}</SelectContent></Select></div>
      <Button variant="outline" className="w-full" onClick={clearFilters}>Clear All Filters</Button>
    </div>
  );

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"><Home className="h-4 w-4" /><span>Home</span><span>/</span><span className="text-slate-900 dark:text-white font-medium">Buy</span></div>
            <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Properties for Sale in Rwanda</h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">Browse {total} verified properties across Kigali and beyond</p>
          </div>
        </div>
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            <aside className="hidden lg:block w-72 shrink-0">
              <div className="sticky top-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-soft">
                <div className="flex items-center justify-between mb-6"><h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Filters</h3>{activeFilterCount > 0 && <Badge variant="secondary" className="text-xs">{activeFilterCount} active</Badge>}</div>
                <FilterContent />
              </div>
            </aside>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <Sheet open={showFilters} onOpenChange={setShowFilters}>
                    <SheetTrigger asChild><Button variant="outline" size="sm" className="lg:hidden"><SlidersHorizontal className="mr-2 h-4 w-4" />Filters{activeFilterCount > 0 && <Badge className="ml-2 bg-accent text-white">{activeFilterCount}</Badge>}</Button></SheetTrigger>
                    <SheetContent side="left" className="w-[320px] overflow-y-auto"><SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader><div className="mt-6"><FilterContent /></div></SheetContent>
                  </Sheet>
                  <div className="hidden sm:flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 p-1">
                    <button onClick={() => setView('grid')} className={`flex items-center justify-center h-8 w-8 rounded-md transition-colors ${view === 'grid' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-400'}`}><LayoutGrid className="h-4 w-4" /></button>
                    <button onClick={() => setView('map')} className={`flex items-center justify-center h-8 w-8 rounded-md transition-colors ${view === 'map' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-400'}`}><MapIcon className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="hidden sm:block text-sm text-slate-500 dark:text-slate-400">{total} results</span>
                  <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1); }}><SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger><SelectContent>{sortOptions.map((opt) => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent></Select>
                </div>
              </div>
              {view === 'grid' ? (
                loading ? (
                  <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 text-slate-400 animate-spin" /></div>
                ) : properties.length > 0 ? (
                  <><div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">{properties.map((property) => <PropertyCard key={property.id} property={property} />)}</div>
                  <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} className="mt-10" /></>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"><Search className="h-10 w-10 text-slate-400" /></div>
                    <h3 className="mt-6 font-display text-lg font-semibold text-slate-900 dark:text-white">No properties found</h3>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-sm">Try adjusting your filters or search criteria to find more properties.</p>
                    <Button variant="outline" className="mt-6" onClick={clearFilters}><X className="mr-2 h-4 w-4" />Clear Filters</Button>
                  </div>
                )
              ) : (
                <div className="relative">
                  <PropertyMap
                    properties={properties}
                    height="600px"
                  />
                  <div className="absolute bottom-4 left-4 z-[1000] rounded-xl bg-white/90 backdrop-blur-md px-4 py-3 shadow-soft"><p className="text-sm font-semibold text-slate-900">{total} properties on map</p><p className="text-xs text-slate-500">Click markers for details</p></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
