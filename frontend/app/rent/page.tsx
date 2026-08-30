'use client';

import { useState, useEffect } from 'react';
import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { PropertyCard } from '@/Frontend/components/site/property-card';
import { Button } from '@/Frontend/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Frontend/components/ui/select';
import { Pagination } from '@/Frontend/components/ui/pagination';
import { propertyTypes, districts } from '@/Backend/data';
import { fetchPropertiesPaginated } from '@/Backend/queries';
import type { Property } from '@/Frontend/types';
import { Home, Search, X, Loader2 } from 'lucide-react';

const sortOptions = [{ value: 'newest', label: 'Newest First' }, { value: 'price-low', label: 'Price: Low to High' }, { value: 'price-high', label: 'Price: High to Low' }];

export default function RentPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;
  const [type, setType] = useState('');
  const [district, setDistrict] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchPropertiesPaginated({
      status: 'for-rent',
      district: district || undefined,
      type: type || undefined,
      page,
      pageSize: PAGE_SIZE,
    }).then(({ properties: data, total: t, totalPages: tp }) => {
      if (!cancelled) {
        // Client-side sort (the API doesn't support all sort options)
        let sorted = [...data];
        switch (sortBy) {
          case 'price-low': sorted.sort((a, b) => a.price - b.price); break;
          case 'price-high': sorted.sort((a, b) => b.price - a.price); break;
          default: sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }
        setProperties(sorted);
        setTotal(t);
        setTotalPages(tp);
        setLoading(false);
      }
    });

    return () => { cancelled = true; };
  }, [page, type, district, sortBy]);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"><Home className="h-4 w-4" /><span>Home</span><span>/</span><span className="text-slate-900 dark:text-white font-medium">Rent</span></div>
            <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Properties for Rent in Rwanda</h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">Browse {total} rental properties across Kigali and beyond</p>
          </div>
        </div>
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <Select value={type || 'all'} onValueChange={(v) => { setType(v === 'all' ? '' : v); setPage(1); }}><SelectTrigger className="w-[160px]"><SelectValue placeholder="Property Type" /></SelectTrigger><SelectContent><SelectItem value="all">All Types</SelectItem>{propertyTypes.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent></Select>
            <Select value={district || 'all'} onValueChange={(v) => { setDistrict(v === 'all' ? '' : v); setPage(1); }}><SelectTrigger className="w-[160px]"><SelectValue placeholder="District" /></SelectTrigger><SelectContent><SelectItem value="all">All Districts</SelectItem>{districts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select>
            <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1); }}><SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger><SelectContent>{sortOptions.map((opt) => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent></Select>
            {(type || district) && <Button variant="ghost" size="sm" onClick={() => { setType(''); setDistrict(''); setPage(1); }}><X className="mr-1 h-4 w-4" />Clear</Button>}
            <span className="ml-auto text-sm text-slate-500 dark:text-slate-400">{total} results</span>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 text-slate-400 animate-spin" /></div>
          ) : properties.length > 0 ? (
            <><div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">{properties.map((property) => <PropertyCard key={property.id} property={property} />)}</div>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} className="mt-10" /></>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"><Search className="h-10 w-10 text-slate-400" /></div>
              <h3 className="mt-6 font-display text-lg font-semibold text-slate-900 dark:text-white">No rentals found</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Try adjusting your filters to find available rentals.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
