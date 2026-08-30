'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { DeveloperShell } from '@/components/developer/developer-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { fetchDeveloperProperties } from '@/queries';
import type { Property } from '@/types';
import { Building2, Home, Eye, DollarSign, TrendingUp, Plus, ArrowRight, MapPin } from 'lucide-react';

export default function DeveloperProjectsPage() {
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const props = await fetchDeveloperProperties(user.id);
      setProperties(props);
      setLoading(false);
    })();
  }, [user]);

  const forSale = properties.filter((p) => p.status === 'for-sale');
  const forRent = properties.filter((p) => p.status === 'for-rent');
  const totalViews = properties.reduce((sum, p) => sum + (Number(p.views) || 0), 0);

  const formatPrice = (p: Property) => {
    const price = Number(p.price);
    if (price >= 1_000_000) return `${(price / 1_000_000).toFixed(1)}M`;
    if (price >= 1_000) return `${(price / 1_000).toFixed(0)}K`;
    return price.toLocaleString();
  };

  return (
    <DeveloperShell title="Projects" description="Overview of your property portfolio">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-5"><Skeleton className="h-11 w-11 rounded-xl" /><Skeleton className="mt-4 h-7 w-20" /><Skeleton className="mt-1 h-4 w-28" /></CardContent></Card>)
        ) : (
          <>
            <Card className="shadow-soft"><CardContent className="p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-500/10"><Building2 className="h-5 w-5 text-purple-500" /></div>
              <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{properties.length}</p>
              <p className="text-sm text-slate-500">Total Properties</p>
            </CardContent></Card>
            <Card className="shadow-soft"><CardContent className="p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10"><TrendingUp className="h-5 w-5 text-emerald-500" /></div>
              <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{forSale.length}</p>
              <p className="text-sm text-slate-500">For Sale</p>
            </CardContent></Card>
            <Card className="shadow-soft"><CardContent className="p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10"><Home className="h-5 w-5 text-blue-500" /></div>
              <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{forRent.length}</p>
              <p className="text-sm text-slate-500">For Rent</p>
            </CardContent></Card>
            <Card className="shadow-soft"><CardContent className="p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-500/10"><Eye className="h-5 w-5 text-amber-500" /></div>
              <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{totalViews.toLocaleString()}</p>
              <p className="text-sm text-slate-500">Total Views</p>
            </CardContent></Card>
          </>
        )}
      </div>

      {/* Property List */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">All Properties</h2>
        <Button size="sm" asChild><Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />Add Property</Link></Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-4 flex items-center gap-4"><Skeleton className="h-16 w-24 rounded-xl" /><div className="flex-1 space-y-1"><Skeleton className="h-4 w-48" /><Skeleton className="h-3 w-32" /></div></CardContent></Card>)}
        </div>
      ) : properties.length > 0 ? (
        <div className="space-y-3">
          {properties.map((p) => (
            <Card key={p.id} className="shadow-soft hover:shadow-elevated transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-24 rounded-xl bg-slate-200 dark:bg-slate-700 shrink-0 overflow-hidden">
                    {p.images?.[0]?.url && <img src={p.images[0].url} alt={p.title} className="h-full w-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">{p.title}</h3>
                      <Badge variant={p.status === 'for-sale' ? 'default' : 'secondary'} className="shrink-0">{p.status === 'for-sale' ? 'Sale' : 'Rent'}</Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{p.district}{p.sector ? `, ${p.sector}` : ''}</span>
                      <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{p.views} views</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{formatPrice(p)} {p.currency}</p>
                    <Button size="sm" variant="ghost" asChild className="mt-1"><Link href={`/property/${p.slug}`}>View</Link></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="shadow-soft">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Building2 className="h-12 w-12 text-slate-300 dark:text-slate-700" />
            <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No properties yet</p>
            <p className="mt-1 text-sm text-slate-500">Add your first property to start building your portfolio.</p>
            <Button className="mt-6" asChild><Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />Add Property</Link></Button>
          </CardContent>
        </Card>
      )}
    </DeveloperShell>
  );
}
