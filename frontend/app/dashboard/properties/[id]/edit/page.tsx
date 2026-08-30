'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { DashboardShell } from '@/Frontend/components/dashboard/dashboard-shell';
import { Button } from '@/Frontend/components/ui/button';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Textarea } from '@/Frontend/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Frontend/components/ui/select';
import { Checkbox } from '@/Frontend/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Separator } from '@/Frontend/components/ui/separator';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchPropertyById, updateProperty, uploadPropertyImage } from '@/Backend/queries';
import { propertyTypes, districts } from '@/Backend/data';
import { ArrowLeft, Save, Loader2, Upload, X, Trash2, Image as ImageIcon } from 'lucide-react';

const amenityOptions = [
  'Swimming Pool', 'Garden', 'Security Guard', 'Parking', 'Air Conditioning',
  'Backup Generator', 'Borehole Water', 'Fiber Internet', 'Gym', 'Elevator',
  'Solar Water Heating', 'CCTV Security', 'Electric Fence', 'Smart Home System',
];

export default function EditPropertyPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = params.id as string;
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState<Array<{ id: string; url: string; alt: string }>>([]);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [notFound, setNotFound] = useState(false);

  const [form, setForm] = useState({
    title: '', type: '', status: 'for-sale', price: '', currency: 'RWF',
    district: '', sector: '', street: '',
    description: '', bedrooms: '0', bathrooms: '0',
    area_sqm: '0', plot_size_sqm: '0', parking: '0',
    furnished: false,
    contactName: '', contactPhone: '', contactEmail: '',
  });

  // Fetch existing property
  useEffect(() => {
    if (!user || !propertyId) return;
    (async () => {
      setLoading(true);
      const prop = await fetchPropertyById(propertyId);
      if (!prop) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      // Verify ownership
      // For now allow editing — ownership check is handled by RLS on update
      setForm({
        title: prop.title,
        type: prop.type,
        status: prop.status,
        price: String(prop.price),
        currency: prop.currency,
        district: prop.district,
        sector: prop.sector,
        street: prop.address,
        description: prop.description,
        bedrooms: String(prop.bedrooms),
        bathrooms: String(prop.bathrooms),
        area_sqm: String(prop.landSize || 0),
        parking: String(prop.parking),
        plot_size_sqm: '0',
        furnished: prop.furnished,
        contactName: '',
        contactPhone: '',
        contactEmail: '',
      });
      setImages(prop.images || []);
      // Derive amenities from the property
      const propAmenities: string[] = [];
      if (prop.pool) propAmenities.push('Swimming Pool');
      if (prop.garden) propAmenities.push('Garden');
      if (prop.security) propAmenities.push('Security Guard');
      if (prop.furnished) propAmenities.push('Air Conditioning');
      // Add any from the amenities array that match known options
      prop.amenities.forEach((a) => {
        if (amenityOptions.includes(a) && !propAmenities.includes(a)) {
          propAmenities.push(a);
        }
      });
      setAmenities(propAmenities);
      setLoading(false);
    })();
  }, [user, propertyId]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0 || !user) return;
    setUploading(true);
    const newImages: Array<{ id: string; url: string; alt: string }> = [];
    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        toast({ title: 'File too large', description: `${file.name} exceeds 10MB limit.`, variant: 'destructive' });
        continue;
      }
      const { error, url } = await uploadPropertyImage(user.id, file);
      if (error) {
        toast({ title: 'Upload failed', description: `${file.name}: ${error}`, variant: 'destructive' });
      } else if (url) {
        newImages.push({ id: `img-${Date.now()}-${Math.random().toString(36).slice(2)}`, url, alt: file.name });
      }
    }
    setImages((prev) => [...prev, ...newImages]);
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const toggleAmenity = (amenity: string) => {
    setAmenities((prev) => prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.type || !form.price || !form.district) {
      toast({ title: 'Missing fields', description: 'Please fill in all required fields.', variant: 'destructive' });
      return;
    }
    setSaving(true);
    const { error } = await updateProperty(propertyId, {
      title: form.title,
      description: form.description,
      type: form.type,
      status: form.status,
      price: Number(form.price),
      currency: form.currency,
      district: form.district,
      sector: form.sector,
      street: form.street,
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      area_sqm: Number(form.area_sqm),
      plot_size_sqm: Number(form.plot_size_sqm),
      furnished: form.furnished,
      parking: Number(form.parking),
      amenities,
      images,
    });
    setSaving(false);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Property updated', description: 'Your listing has been saved successfully.' });
      router.push('/dashboard/properties');
    }
  };

  if (loading) {
    return (
      <DashboardShell title="Edit Property" description="Update your property listing">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 text-slate-400 animate-spin" />
        </div>
      </DashboardShell>
    );
  }

  if (notFound) {
    return (
      <DashboardShell title="Edit Property" description="Update your property listing">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-slate-500 dark:text-slate-400">Property not found.</p>
          <Button asChild className="mt-4"><Link href="/dashboard/properties">Back to Properties</Link></Button>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      title="Edit Property"
      description="Update your property listing details"
      action={
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/properties"><ArrowLeft className="mr-1.5 h-4 w-4" />Back</Link>
        </Button>
      }
    >
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
        {/* Basic Info */}
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Property Title *</Label>
              <Input id="title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Modern Villa in Nyarutarama" className="mt-1.5" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Property Type *</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>{propertyTypes.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Listing Type *</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="for-sale">For Sale</SelectItem>
                    <SelectItem value="for-rent">For Rent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your property..." className="mt-1.5 min-h-[120px]" />
            </div>
          </CardContent>
        </Card>

        {/* Pricing */}
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base">Pricing</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="price">Price (RWF) *</Label>
                <Input id="price" type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="e.g. 850000000" className="mt-1.5" />
              </div>
              <div>
                <Label>Currency</Label>
                <Select value={form.currency} onValueChange={(v) => setForm({ ...form, currency: v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RWF">RWF</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Property Details */}
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base">Property Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <Label htmlFor="bedrooms">Bedrooms</Label>
                <Input id="bedrooms" type="number" min="0" value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="bathrooms">Bathrooms</Label>
                <Input id="bathrooms" type="number" min="0" value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: e.target.value })} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="area">Area (m²)</Label>
                <Input id="area" type="number" min="0" value={form.area_sqm} onChange={(e) => setForm({ ...form, area_sqm: e.target.value })} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="parking">Parking</Label>
                <Input id="parking" type="number" min="0" value={form.parking} onChange={(e) => setForm({ ...form, parking: e.target.value })} className="mt-1.5" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="plot">Plot Size (m²)</Label>
                <Input id="plot" type="number" min="0" value={form.plot_size_sqm} onChange={(e) => setForm({ ...form, plot_size_sqm: e.target.value })} className="mt-1.5" />
              </div>
              <div className="flex items-center gap-2 pt-7">
                <Checkbox id="furnished" checked={form.furnished} onCheckedChange={(v) => setForm({ ...form, furnished: v === true })} />
                <Label htmlFor="furnished" className="cursor-pointer">Furnished</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Amenities */}
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base">Amenities & Features</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {amenityOptions.map((amenity) => (
                <div key={amenity} className="flex items-center gap-2">
                  <Checkbox
                    id={`amenity-${amenity}`}
                    checked={amenities.includes(amenity)}
                    onCheckedChange={() => toggleAmenity(amenity)}
                  />
                  <Label htmlFor={`amenity-${amenity}`} className="cursor-pointer text-sm font-normal">{amenity}</Label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Location */}
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base">Location</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>District *</Label>
                <Select value={form.district} onValueChange={(v) => setForm({ ...form, district: v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select district" /></SelectTrigger>
                  <SelectContent>{districts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="sector">Sector</Label>
                <Input id="sector" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} placeholder="e.g. Nyarutarama" className="mt-1.5" />
              </div>
            </div>
            <div>
              <Label htmlFor="street">Street Address</Label>
              <Input id="street" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} placeholder="e.g. KG 9 Ave" className="mt-1.5" />
            </div>
          </CardContent>
        </Card>

        {/* Photos */}
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base">Photos</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((img) => (
                  <div key={img.id} className="relative group aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                    <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div
              className="rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-8 text-center cursor-pointer hover:border-accent transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? (
                <div className="flex flex-col items-center">
                  <Loader2 className="h-8 w-8 text-accent animate-spin" />
                  <p className="mt-2 text-sm text-slate-500">Uploading...</p>
                </div>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-slate-400 mx-auto" />
                  <p className="mt-2 text-sm text-slate-500">Click to add more photos</p>
                  <p className="text-xs text-slate-400">PNG, JPG up to 10MB each</p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={handleImageUpload}
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex items-center gap-4 pb-8">
          <Button type="submit" size="lg" disabled={saving || uploading}>
            {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : <><Save className="mr-2 h-4 w-4" />Save Changes</>}
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={() => router.push('/dashboard/properties')}>
            Cancel
          </Button>
        </div>
      </form>
    </DashboardShell>
  );
}
