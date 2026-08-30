'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { AdminShell } from '@/Frontend/components/admin/admin-shell';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Badge } from '@/Frontend/components/ui/badge';
import { Button } from '@/Frontend/components/ui/button';
import { Input } from '@/Frontend/components/ui/input';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchAdminProperties, togglePropertyVerified, deleteProperty } from '@/Backend/queries';
import { formatPrice } from '@/Frontend/utils';
import { Search, CheckCircle2, XCircle, Trash2, Eye } from 'lucide-react';
import Link from 'next/link';

interface PropertyRow {
  id: string;
  title: string;
  slug: string;
  price: number;
  currency: string;
  type: string;
  status: string;
  verified: boolean;
  featured: boolean;
  district: string;
  sector: string;
  images: Array<{ id: string; url: string; alt: string }>;
  created_at: string;
}

export default function AdminPropertiesPage() {
  const { toast } = useToast();
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const data = await fetchAdminProperties(search || undefined);
      setProperties(data as PropertyRow[]);
      setLoading(false);
    })();
  }, [search]);

  const handleToggleVerified = async (id: string, current: boolean) => {
    setActionLoading(id);
    const { error } = await togglePropertyVerified(id, current);
    setActionLoading(null);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      setProperties((prev) => prev.map((p) => p.id === id ? { ...p, verified: !current } : p));
      toast({ title: 'Success', description: `Property ${current ? 'unverified' : 'verified'}.` });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this property? This cannot be undone.')) return;
    setActionLoading(id);
    const { error } = await deleteProperty(id);
    setActionLoading(null);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      setProperties((prev) => prev.filter((p) => p.id !== id));
      toast({ title: 'Deleted', description: 'Property has been deleted.' });
    }
  };

  return (
    <AdminShell title="Properties" description="Manage all property listings">
      <div className="mb-4 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input placeholder="Search by title, district, or sector..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Card key={i} className="shadow-soft"><Skeleton className="h-40 w-full rounded-t-xl" /><CardContent className="p-4 space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-24" /><Skeleton className="h-8 w-20" /></CardContent></Card>)}
        </div>
      ) : properties.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => (
            <Card key={p.id} className="shadow-soft overflow-hidden">
              <div className="relative aspect-video bg-slate-100 dark:bg-slate-800">
                {p.images?.[0]?.url ? <Image src={p.images[0].url} alt={p.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" /> : <div className="flex items-center justify-center h-full text-slate-400">No image</div>}
                {p.verified && <Badge className="absolute top-2 left-2 bg-blue-500"><CheckCircle2 className="mr-1 h-3 w-3" />Verified</Badge>}
              </div>
              <CardContent className="p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{p.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{p.sector}, {p.district}</p>
                <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{formatPrice(p.price, p.currency)}</p>
                <div className="mt-3 flex items-center gap-2">
                  <Badge variant="secondary" className="capitalize">{p.type}</Badge>
                  <Badge variant={p.status === 'for-sale' ? 'secondary' : 'default'}>{p.status === 'for-sale' ? 'For Sale' : 'For Rent'}</Badge>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <Button size="sm" variant="outline" onClick={() => handleToggleVerified(p.id, p.verified)} disabled={actionLoading === p.id}>
                    {p.verified ? <><XCircle className="h-3.5 w-3.5 mr-1" />Unverify</> : <><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Verify</>}
                  </Button>
                  <Button size="sm" variant="ghost" asChild><Link href={`/property/${p.slug}`}><Eye className="h-3.5 w-3.5" /></Link></Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(p.id)} disabled={actionLoading === p.id}><Trash2 className="h-3.5 w-3.5 text-rose-500" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="shadow-soft"><CardContent className="p-8 text-center text-sm text-slate-400">No properties found.</CardContent></Card>
      )}
    </AdminShell>
  );
}
