'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { DashboardShell } from '@/Frontend/components/dashboard/dashboard-shell';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Badge } from '@/Frontend/components/ui/badge';
import { Button } from '@/Frontend/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/Frontend/components/ui/dialog';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchUserProperties, deleteProperty, updatePropertyStatus } from '@/Backend/queries';
import { formatPrice } from '@/Frontend/utils';
import {
  Plus, Pencil, Trash2, Eye, Home, MapPin, BedDouble, Bath,
  Loader2, CheckCircle2, ExternalLink, MoreVertical, AlertCircle,
  ArrowRightCircle,
} from 'lucide-react';
import type { Property } from '@/Frontend/types';

export default function MyPropertiesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState<Property | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user) {
      fetchUserProperties(user.id).then((data) => {
        setProperties(data);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleDelete = async () => {
    if (!deleteDialog) return;
    setDeleting(true);
    const { error } = await deleteProperty(deleteDialog.id);
    setDeleting(false);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      setProperties((prev) => prev.filter((p) => p.id !== deleteDialog.id));
      toast({ title: 'Deleted', description: `"${deleteDialog.title}" has been removed.` });
      setDeleteDialog(null);
    }
  };

  const handleStatusChange = async (propertyId: string, newStatus: 'for-sale' | 'for-rent' | 'sold' | 'rented') => {
    const { error } = await updatePropertyStatus(propertyId, newStatus);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      setProperties((prev) => prev.map((p) => p.id === propertyId ? { ...p, status: newStatus } : p));
      const labels: Record<string, string> = { 'for-sale': 'For Sale', 'for-rent': 'For Rent', sold: 'Sold', rented: 'Rented' };
      toast({ title: 'Status updated', description: `Property marked as ${labels[newStatus]}.` });
    }
  };

  const totalViews = properties.reduce((sum, p) => sum + p.views, 0);
  const totalFavorites = properties.length; // placeholder

  return (
    <DashboardShell
      title="My Properties"
      description="Manage and track all your property listings"
      action={
        <Button asChild className="hidden sm:flex">
          <Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />Add Property</Link>
        </Button>
      }
    >
      {/* Stats Bar */}
      {!loading && properties.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-6 sm:grid-cols-3">
          {[
            { label: 'Total Listings', value: properties.length },
            { label: 'Total Views', value: totalViews.toLocaleString() },
            { label: 'For Sale', value: properties.filter((p) => p.status === 'for-sale').length },
          ].map((stat) => (
            <Card key={stat.label} className="shadow-soft">
              <CardContent className="p-4">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Properties List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="shadow-soft">
              <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row">
                  <Skeleton className="aspect-video sm:w-64 sm:aspect-auto shrink-0" />
                  <div className="flex-1 p-5 space-y-3">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-8 w-32" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : properties.length === 0 ? (
        <Card className="shadow-soft">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Home className="h-12 w-12 text-slate-300 dark:text-slate-700" />
            <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No properties yet</p>
            <p className="mt-1 text-sm text-slate-500">Create your first listing to get started.</p>
            <Button className="mt-6" asChild>
              <Link href="/sell"><Plus className="mr-1.5 h-4 w-4" />Create Listing</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {properties.map((property) => (
            <Card key={property.id} className="shadow-soft overflow-hidden hover:shadow-elevated transition-shadow">
              <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row">
                  {/* Image */}
                  <Link href={`/property/${property.slug}`} className="relative aspect-video sm:w-64 sm:aspect-auto shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800">
                    {property.images[0]?.url ? (
                      <Image src={property.images[0].url} alt={property.title} fill sizes="256px" className="object-cover hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="flex h-full items-center justify-center"><Home className="h-10 w-10 text-slate-300" /></div>
                    )}
                  </Link>

                  {/* Details */}
                  <div className="flex-1 p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {property.verified && (
                            <Badge className="bg-blue-500 text-[10px] gap-1"><CheckCircle2 className="h-3 w-3" />Verified</Badge>
                          )}
                          <Badge variant={property.status === 'for-sale' ? 'secondary' : 'default'} className="text-[10px]">
                            {property.status === 'for-sale' ? 'For Sale' : 'For Rent'}
                          </Badge>
                        </div>
                        <Link href={`/property/${property.slug}`}>
                          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white hover:text-accent transition-colors line-clamp-1">
                            {property.title}
                          </h3>
                        </Link>
                        <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                          <MapPin className="h-3.5 w-3.5" />
                          {property.sector}, {property.district}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-lg font-bold text-slate-900 dark:text-white">
                          {formatPrice(property.price, property.currency)}
                        </p>
                        {property.status === 'for-rent' && (
                          <p className="text-xs text-slate-400">/month</p>
                        )}
                      </div>
                    </div>

                    {/* Property Specs */}
                    <div className="mt-3 flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
                      {property.bedrooms > 0 && (
                        <span className="flex items-center gap-1.5">
                          <BedDouble className="h-4 w-4 text-slate-400" />{property.bedrooms} Beds
                        </span>
                      )}
                      {property.bathrooms > 0 && (
                        <span className="flex items-center gap-1.5">
                          <Bath className="h-4 w-4 text-slate-400" />{property.bathrooms} Baths
                        </span>
                      )}
                      {property.landSize > 0 && (
                        <span className="text-slate-400">{property.landSize} m²</span>
                      )}
                      <span className="flex items-center gap-1 text-slate-400">
                        <Eye className="h-3.5 w-3.5" />{property.views} views
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                      <Button size="sm" asChild>
                        <Link href={`/dashboard/properties/${property.id}/edit`}>
                          <Pencil className="mr-1.5 h-3.5 w-3.5" />Edit
                        </Link>
                      </Button>
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/property/${property.slug}`} target="_blank">
                          <ExternalLink className="mr-1.5 h-3.5 w-3.5" />View
                        </Link>
                      </Button>
                      {/* Status Change Dropdown */}
                      <div className="relative group">
                        <Button size="sm" variant="outline" className="gap-1.5">
                          <ArrowRightCircle className="h-3.5 w-3.5" />Status
                        </Button>
                        <div className="absolute bottom-full left-0 mb-1 hidden group-hover:block z-50">
                          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-elevated p-1.5 min-w-[140px]">
                            {([
                              { value: 'for-sale', label: 'For Sale', color: 'text-blue-600' },
                              { value: 'for-rent', label: 'For Rent', color: 'text-emerald-600' },
                              { value: 'sold', label: 'Mark Sold', color: 'text-amber-600' },
                              { value: 'rented', label: 'Mark Rented', color: 'text-purple-600' },
                            ] as const).map((opt) => (
                              <button
                                key={opt.value}
                                onClick={() => handleStatusChange(property.id, opt.value)}
                                className={`flex items-center w-full rounded-lg px-3 py-1.5 text-xs font-medium transition-colors text-left ${
                                  property.status === opt.value
                                    ? 'bg-slate-100 dark:bg-slate-800 font-bold'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                } ${opt.color}`}
                              >
                                {property.status === opt.value && <CheckCircle2 className="mr-1.5 h-3 w-3" />}
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 ml-auto"
                        onClick={() => setDeleteDialog(property)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteDialog} onOpenChange={(open) => { if (!open) setDeleteDialog(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 dark:bg-rose-500/10">
                <AlertCircle className="h-5 w-5 text-rose-500" />
              </div>
              Delete Property
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>&ldquo;{deleteDialog?.title}&rdquo;</strong>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-3.5 w-3.5" />}
              Delete Property
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
