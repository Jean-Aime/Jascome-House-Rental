'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { DashboardShell } from '@/Frontend/components/dashboard/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Badge } from '@/Frontend/components/ui/badge';
import { Button } from '@/Frontend/components/ui/button';
import { Checkbox } from '@/Frontend/components/ui/checkbox';
import { Separator } from '@/Frontend/components/ui/separator';
import { Heart, Trash2, GitCompareArrows, X, BedDouble, Bath, Maximize, Car, Eye, MapPin, CheckCircle2, Sofa, TreePalm, Waves, Shield } from 'lucide-react';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchFavorites, toggleFavorite } from '@/Backend/queries';
import { formatPrice } from '@/Frontend/utils';
import type { Property } from '@/Frontend/types';

export default function FavoritesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [favorites, setFavorites] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [compareMode, setCompareMode] = useState(false);

  useEffect(() => {
    if (user) {
      fetchFavorites(user.id).then((data) => {
        setFavorites(data);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleRemove = async (propertyId: string) => {
    if (!user) return;
    await toggleFavorite(user.id, propertyId);
    setFavorites((prev) => prev.filter((p) => p.id !== propertyId));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(propertyId);
      return next;
    });
    toast({ title: 'Removed', description: 'Property removed from favorites.' });
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (next.size >= 4) {
          toast({ title: 'Maximum 4 properties', description: 'You can compare up to 4 properties at a time.', variant: 'destructive' });
          return prev;
        }
        next.add(id);
      }
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === favorites.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(favorites.slice(0, 4).map((p) => p.id)));
    }
  };

  const selectedProperties = favorites.filter((p) => selectedIds.has(p.id));

  if (loading) {
    return (
      <DashboardShell title="Favorites" description="Properties you've saved for later">
        <div className="text-slate-400">Loading...</div>
      </DashboardShell>
    );
  }

  if (favorites.length === 0) {
    return (
      <DashboardShell title="Favorites" description="Properties you've saved for later">
        <Card className="shadow-soft">
          <CardContent className="p-12 text-center">
            <Heart className="h-12 w-12 text-slate-300 mx-auto" />
            <p className="mt-4 text-slate-500 dark:text-slate-400">No favorites yet. Browse properties and click the heart icon to save them here.</p>
            <Button asChild className="mt-4"><Link href="/buy">Browse Properties</Link></Button>
          </CardContent>
        </Card>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      title="Favorites"
      description="Properties you've saved for later"
      action={
        selectedIds.size >= 2 ? (
          <Button onClick={() => setCompareMode(true)} className="gap-2">
            <GitCompareArrows className="h-4 w-4" />
            Compare ({selectedIds.size})
          </Button>
        ) : undefined
      }
    >
      {/* Selection Bar */}
      <div className="flex items-center justify-between mb-6 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft">
        <div className="flex items-center gap-3">
          <Checkbox
            id="select-all"
            checked={selectedIds.size === favorites.length && favorites.length > 0}
            onCheckedChange={selectAll}
          />
          <label htmlFor="select-all" className="text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            Select all ({favorites.length} properties)
          </label>
        </div>
        <div className="flex items-center gap-3">
          {selectedIds.size > 0 && (
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {selectedIds.size} selected
            </span>
          )}
          {selectedIds.size >= 2 && (
            <Button size="sm" onClick={() => setCompareMode(true)} className="gap-2">
              <GitCompareArrows className="h-4 w-4" />
              Compare Now
            </Button>
          )}
        </div>
      </div>

      {/* Comparison View */}
      {compareMode && selectedProperties.length >= 2 && (
        <ComparisonView
          properties={selectedProperties}
          onClose={() => setCompareMode(false)}
          onRemove={(id) => {
            toggleSelect(id);
            if (selectedIds.size <= 2) setCompareMode(false);
          }}
        />
      )}

      {/* Favorites List */}
      <div className="space-y-4">
        {favorites.map((property) => (
          <Card
            key={property.id}
            className={`shadow-soft overflow-hidden transition-all ${
              selectedIds.has(property.id) ? 'ring-2 ring-accent ring-offset-2 dark:ring-offset-slate-950' : ''
            }`}
          >
            <CardContent className="p-0">
              <div className="flex flex-col sm:flex-row">
                {/* Checkbox + Image */}
                <div className="relative shrink-0">
                  <div className="absolute top-3 left-3 z-10">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm shadow-sm">
                      <Checkbox
                        checked={selectedIds.has(property.id)}
                        onCheckedChange={() => toggleSelect(property.id)}
                      />
                    </div>
                  </div>
                  <Link href={`/property/${property.slug}`} className="block relative aspect-video sm:w-64 sm:aspect-auto overflow-hidden">
                    <Image src={property.images[0]?.url ?? ''} alt={property.title} fill sizes="256px" className="object-cover hover:scale-105 transition-transform duration-500" />
                  </Link>
                </div>

                {/* Details */}
                <div className="flex-1 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {property.verified && <Badge className="bg-blue-500 text-[10px] gap-1"><CheckCircle2 className="h-3 w-3" />Verified</Badge>}
                        <Badge variant={property.status === 'for-sale' ? 'secondary' : 'default'} className="text-[10px]">{property.status === 'for-sale' ? 'For Sale' : 'For Rent'}</Badge>
                      </div>
                      <Link href={`/property/${property.slug}`}>
                        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white hover:text-accent transition-colors">{property.title}</h3>
                      </Link>
                      <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3.5 w-3.5" />{property.sector}, {property.district}
                      </div>
                    </div>
                    <span className="text-xl font-bold text-slate-900 dark:text-white shrink-0">
                      {formatPrice(property.price, property.currency)}
                      {property.status === 'for-rent' && <span className="text-sm font-normal text-slate-400">/month</span>}
                    </span>
                  </div>

                  {/* Quick Specs */}
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
                    {property.bedrooms > 0 && <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-slate-400" />{property.bedrooms} Beds</span>}
                    {property.bathrooms > 0 && <span className="flex items-center gap-1.5"><Bath className="h-4 w-4 text-slate-400" />{property.bathrooms} Baths</span>}
                    {property.landSize > 0 && <span className="flex items-center gap-1.5"><Maximize className="h-4 w-4 text-slate-400" />{property.landSize} m²</span>}
                    {property.parking > 0 && <span className="flex items-center gap-1.5"><Car className="h-4 w-4 text-slate-400" />{property.parking} Parking</span>}
                    <span className="flex items-center gap-1 text-slate-400"><Eye className="h-3.5 w-3.5" />{property.views}</span>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <Button size="sm" variant="outline">
                      <Heart className="mr-1.5 h-3.5 w-3.5 fill-red-500 text-red-500" />Saved
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleRemove(property.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="sm" asChild className="ml-auto">
                      <Link href={`/property/${property.slug}`}>View Details</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}

// ─── Comparison View Component ───────────────────────────────────────────────

function ComparisonView({
  properties,
  onClose,
  onRemove,
}: {
  properties: Property[];
  onClose: () => void;
  onRemove: (id: string) => void;
}) {
  const rows: Array<{ label: string; key: keyof Property | ((p: Property) => React.ReactNode); icon?: React.ReactNode }> = [
    { label: 'Type', key: 'type', icon: <Maximize className="h-4 w-4 text-slate-400" /> },
    { label: 'Status', key: (p) => <Badge variant={p.status === 'for-sale' ? 'secondary' : 'default'}>{p.status === 'for-sale' ? 'For Sale' : 'For Rent'}</Badge> },
    { label: 'Price', key: (p) => <span className="font-bold text-lg">{formatPrice(p.price, p.currency)}{p.status === 'for-rent' && <span className="text-sm font-normal text-slate-400">/mo</span>}</span> },
    { label: 'Bedrooms', key: 'bedrooms', icon: <BedDouble className="h-4 w-4 text-slate-400" /> },
    { label: 'Bathrooms', key: 'bathrooms', icon: <Bath className="h-4 w-4 text-slate-400" /> },
    { label: 'Land Size', key: (p) => p.landSize > 0 ? `${p.landSize} m²` : '—', icon: <Maximize className="h-4 w-4 text-slate-400" /> },
    { label: 'Parking', key: (p) => p.parking > 0 ? String(p.parking) : '—', icon: <Car className="h-4 w-4 text-slate-400" /> },
    { label: 'Location', key: (p) => `${p.sector}, ${p.district}`, icon: <MapPin className="h-4 w-4 text-slate-400" /> },
    { label: 'Furnished', key: (p) => p.furnished ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <span className="text-slate-300">—</span>, icon: <Sofa className="h-4 w-4 text-slate-400" /> },
    { label: 'Garden', key: (p) => p.garden ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <span className="text-slate-300">—</span>, icon: <TreePalm className="h-4 w-4 text-slate-400" /> },
    { label: 'Pool', key: (p) => p.pool ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <span className="text-slate-300">—</span>, icon: <Waves className="h-4 w-4 text-slate-400" /> },
    { label: 'Security', key: (p) => p.security ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <span className="text-slate-300">—</span>, icon: <Shield className="h-4 w-4 text-slate-400" /> },
    { label: 'Verified', key: (p) => p.verified ? <Badge className="bg-blue-500 text-[10px]">Verified</Badge> : <Badge variant="secondary" className="text-[10px]">Unverified</Badge> },
    { label: 'Views', key: (p) => p.views.toLocaleString(), icon: <Eye className="h-4 w-4 text-slate-400" /> },
  ];

  const getCellValue = (row: typeof rows[0], property: Property) => {
    if (typeof row.key === 'function') return row.key(property);
    const val = property[row.key as keyof Property];
    if (typeof val === 'boolean') return val ? '✓' : '—';
    if (typeof val === 'number') return val > 0 ? String(val) : '—';
    return String(val ?? '—');
  };

  return (
    <Card className="shadow-elevated mb-8 overflow-hidden border-accent/20">
      <CardHeader className="bg-gradient-to-r from-accent/5 to-accent/10 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <GitCompareArrows className="h-5 w-5 text-accent" />
            Property Comparison ({properties.length} properties)
          </CardTitle>
          <Button size="sm" variant="ghost" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0 overflow-x-auto">
        <table className="w-full min-w-[600px]">
          {/* Header: Property Images + Titles */}
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800">
              <th className="w-40 p-4 text-left text-sm font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50">
                Feature
              </th>
              {properties.map((p) => (
                <th key={p.id} className="p-4 text-center min-w-[200px]">
                  <div className="relative">
                    <button
                      onClick={() => onRemove(p.id)}
                      className="absolute -top-1 -right-1 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 hover:bg-rose-100 hover:text-rose-500 transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    <Link href={`/property/${p.slug}`} className="block group">
                      <div className="relative h-32 w-full rounded-xl overflow-hidden mb-3">
                        <Image src={p.images[0]?.url ?? ''} alt={p.title} fill sizes="200px" className="object-cover group-hover:scale-105 transition-transform duration-300" />
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-accent transition-colors line-clamp-2">{p.title}</h4>
                      <p className="text-xs text-slate-500 mt-1">{p.sector}, {p.district}</p>
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.label} className={`border-b border-slate-100 dark:border-slate-800 ${i % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/50 dark:bg-slate-900/50'}`}>
                <td className="p-4 text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  {row.icon}
                  {row.label}
                </td>
                {properties.map((p) => (
                  <td key={p.id} className="p-4 text-center text-sm text-slate-600 dark:text-slate-300">
                    {getCellValue(row, p)}
                  </td>
                ))}
              </tr>
            ))}
            {/* Amenities row */}
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-4 text-sm font-medium text-slate-700 dark:text-slate-300">Amenities</td>
              {properties.map((p) => (
                <td key={p.id} className="p-4 text-center">
                  <div className="flex flex-wrap justify-center gap-1">
                    {p.amenities.length > 0 ? p.amenities.slice(0, 4).map((a) => (
                      <Badge key={a} variant="secondary" className="text-[10px] font-normal">{a}</Badge>
                    )) : <span className="text-slate-300">—</span>}
                    {p.amenities.length > 4 && <Badge variant="secondary" className="text-[10px]">+{p.amenities.length - 4}</Badge>}
                  </div>
                </td>
              ))}
            </tr>
            {/* Action row */}
            <tr>
              <td className="p-4" />
              {properties.map((p) => (
                <td key={p.id} className="p-4 text-center">
                  <Button size="sm" asChild>
                    <Link href={`/property/${p.slug}`}>View Details</Link>
                  </Button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
