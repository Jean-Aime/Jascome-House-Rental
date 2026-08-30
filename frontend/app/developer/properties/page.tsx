'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { DeveloperShell } from '@/components/developer/developer-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { fetchDeveloperProperties } from '@/queries';
import type { Property } from '@/types';
import { Home, Eye, Heart, Plus, MapPin, Bed, Bath, Edit, ExternalLink, Building2 } from 'lucide-react';

export default function DeveloperPropertiesPage() {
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

  const formatPrice = (p: Property) => {
    const price = Number(p.price);
    if (price >= 1_000_000) return `${(price / 1_000_000).toFixed(1)}M`;
    if (price >= 1_000) return `${(price / 1_000).toFixed(0)}K`;
    return price.toLocaleString();
  };

  const PropertyCard = ({ property }: { property: Property }) => (
    <Card className="shadow-soft hover:shadow-elevated transition-shadow overflow-hidden">
      <div className="relative h-44 bg-slate-200 dark:bg-slate-700">
        {property.images?.[0]?.url ? (
          <img src={property.images[0].url} alt={property.title} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center"><Home className="h-10 w-10 text-slate-400" /></div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant={property.status === 'for-sale' ? 'default' : 'secondary'}>{property.status === 'for-sale' ? 'For Sale' : 'For Rent'}</Badge>
          {property.verified && <Badge className="bg-emerald-500">Verified</Badge>}
        </div>
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-slate-900 dark:text-white truncate">{property.title}</h3>
        <div className="flex items-center gap-1.5 mt-1 text-sm text-slate-500">
          <MapPin className="h-3.5 w-3.5" />{property.district}{property.sector ? `, ${property.sector}` : ''}
        </div>
        <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
          {property.bedrooms > 0 && <span className="flex items-center gap-1"><Bed className="h-3.5 w-3.5" />{property.bedrooms} bed</span>}
          {property.bathrooms > 0 && <span className="flex items-center gap-1"><Bath className="h-3.5 w-3.5" />{property.bathrooms} bath</span>}
          <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{property.views}</span>
        </div>
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <p className="text-lg font-bold text-slate-900 dark:text-white">{formatPrice(property)} {property.currency}</p>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" asChild><Link href={`/property/${property.slug}`}><ExternalLink className="h-4 w-4" /></Link></Button>
            <Button size="sm" variant="ghost" asChild><Link href={`/dashboard/properties/${property.id}/edit`}><Edit className="h-4 w-4" /></Link></Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <DeveloperShell title="Properties" description="Manage your property listings" action={<Button className="hidden sm:flex" asChild><Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />New Listing</Link></Button>}>
      <Tabs defaultValue="all">
        <TabsList className="mb-6">
          <TabsTrigger value="all" className="gap-1.5">All ({properties.length})</TabsTrigger>
          <TabsTrigger value="sale" className="gap-1.5">For Sale ({forSale.length})</TabsTrigger>
          <TabsTrigger value="rent" className="gap-1.5">For Rent ({forRent.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <Card key={i} className="shadow-soft overflow-hidden"><Skeleton className="h-44 w-full" /><CardContent className="p-4 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></CardContent></Card>)}
            </div>
          ) : properties.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {properties.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>
          ) : (
            <Card className="shadow-soft"><CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Building2 className="h-12 w-12 text-slate-300 dark:text-slate-700" />
              <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No properties yet</p>
              <Button className="mt-6" asChild><Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />Add Property</Link></Button>
            </CardContent></Card>
          )}
        </TabsContent>

        <TabsContent value="sale">
          {forSale.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{forSale.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
          ) : (
            <Card className="shadow-soft"><CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Home className="h-12 w-12 text-slate-300 dark:text-slate-700" />
              <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No properties for sale</p>
            </CardContent></Card>
          )}
        </TabsContent>

        <TabsContent value="rent">
          {forRent.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{forRent.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
          ) : (
            <Card className="shadow-soft"><CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Home className="h-12 w-12 text-slate-300 dark:text-slate-700" />
              <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No properties for rent</p>
            </CardContent></Card>
          )}
        </TabsContent>
      </Tabs>
    </DeveloperShell>
  );
}
