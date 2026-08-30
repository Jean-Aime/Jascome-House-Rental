'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { Button } from '@/Frontend/components/ui/button';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Textarea } from '@/Frontend/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Frontend/components/ui/select';
import { Checkbox } from '@/Frontend/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { createPropertyListing, uploadPropertyImage } from '@/Backend/queries';
import { slugify } from '@/Frontend/utils';
import { useToast } from '@/Frontend/hooks/use-toast';
import { Upload, X, ArrowRight, Loader2, Users, ShieldCheck, BarChart3, DollarSign, Lock } from 'lucide-react';

const benefits = [
  { icon: Users, title: 'Reach 5,400+ Buyers', description: 'Get your property in front of thousands of active buyers and renters across Rwanda.' },
  { icon: ShieldCheck, title: 'Verified Listings', description: 'Our verification process builds trust and increases inquiry rates by 3x.' },
  { icon: BarChart3, title: 'Advanced Analytics', description: 'Track views, saves, and inquiries with our real-time analytics dashboard.' },
  { icon: DollarSign, title: 'Free to List', description: 'List your property for free. Only pay for optional premium features.' },
];

const districts = ['Gasabo', 'Nyarugenge', 'Kicukiro', 'Rubavu', 'Musanze', 'Huye', 'Muhanga', 'Rwamagana', 'Gisenyi'];
const propertyTypes = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'house', label: 'House' },
  { value: 'villa', label: 'Villa' },
  { value: 'land', label: 'Land' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'office', label: 'Office' },
];
const amenityOptions = ['Swimming Pool', 'Garden', 'Security Guard', 'Parking', 'Air Conditioning', 'Backup Generator', 'Borehole Water', 'Fiber Internet', 'Gym', 'Elevator'];

export default function SellPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState<Array<{ id: string; url: string; alt: string }>>([]);
  const [form, setForm] = useState({
    title: '', type: '', status: 'for-sale', price: '', currency: 'RWF',
    district: '', sector: '', cell: '', street: '',
    description: '', bedrooms: '0', bathrooms: '0',
    area_sqm: '0', plot_size: '0', parking: '0',
    furnished: false, latitude: '', longitude: '',
    contactName: '', contactPhone: '', contactEmail: '',
  });
  const [amenities, setAmenities] = useState<string[]>([]);

  // Redirect unauthenticated users to Get Started
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/register?role=seller');
    }
  }, [user, authLoading, router]);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    if (!user) {
      toast({ title: 'Authentication required', description: 'Please sign in to upload images.', variant: 'destructive' });
      return;
    }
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
    if (!user) {
      toast({ title: 'Authentication required', description: 'Please sign in to list a property.', variant: 'destructive' });
      return;
    }
    if (!form.title.trim() || !form.type || !form.price || !form.district) {
      toast({ title: 'Missing fields', description: 'Please fill in all required fields.', variant: 'destructive' });
      return;
    }
    if (images.length === 0) {
      toast({ title: 'Photos required', description: 'Please upload at least one photo of your property.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    const { error } = await createPropertyListing({
      user_id: user.id,
      title: form.title,
      slug: slugify(form.title) + '-' + Date.now().toString(36),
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
      furnished: form.furnished,
      parking: Number(form.parking),
      amenities,
      images,
    });
    setSubmitting(false);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Property listed', description: 'Your property has been submitted successfully.' });
      router.push('/dashboard/properties');
    }
  };

  // Show loading while checking auth
  if (authLoading || !user) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
          <div className="flex items-center justify-center py-40">
            <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-20">
          <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
            <div className="max-w-3xl">
              <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">List Your Property</h1>
              <p className="mt-5 text-lg text-slate-300 max-w-xl">
                Reach thousands of verified buyers and renters across Rwanda. It&apos;s fast, free, and trusted.
              </p>
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map((benefit) => { const Icon = benefit.icon; return (
                <Card key={benefit.title} className="shadow-soft">
                  <CardContent className="p-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10"><Icon className="h-6 w-6 text-accent" /></div>
                    <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">{benefit.title}</h3>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{benefit.description}</p>
                  </CardContent>
                </Card>
              ); })}
            </div>
          </div>
        </section>

        <section className="pb-20">
          <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <Card className="shadow-float">
              <CardHeader>
                <CardTitle className="font-display text-2xl">Property Details</CardTitle>
                <p className="text-sm text-slate-500 dark:text-slate-400">Fill in the details below. Fields marked with * are required.</p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Basic Info */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm uppercase tracking-wide">Basic Information</h3>
                    <div><Label htmlFor="title">Property Title *</Label><Input id="title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Modern Villa in Nyarutarama" className="mt-1.5" /></div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div><Label htmlFor="type">Property Type *</Label><Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}><SelectTrigger className="mt-1.5"><SelectValue placeholder="Select type" /></SelectTrigger><SelectContent>{propertyTypes.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent></Select></div>
                      <div><Label htmlFor="status">Listing Type *</Label><Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}><SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="for-sale">For Sale</SelectItem><SelectItem value="for-rent">For Rent</SelectItem></SelectContent></Select></div>
                    </div>
                    <div><Label htmlFor="description">Description</Label><Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your property in detail..." className="mt-1.5 min-h-[120px]" /></div>
                  </div>

                  {/* Price */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm uppercase tracking-wide">Pricing</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div><Label htmlFor="price">Price (RWF) *</Label><Input id="price" type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="e.g. 850000000" className="mt-1.5" /></div>
                      <div><Label htmlFor="currency">Currency</Label><Select value={form.currency} onValueChange={(v) => setForm({ ...form, currency: v })}><SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="RWF">RWF</SelectItem><SelectItem value="USD">USD</SelectItem></SelectContent></Select></div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm uppercase tracking-wide">Property Details</h3>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      <div><Label htmlFor="bedrooms">Bedrooms</Label><Input id="bedrooms" type="number" min="0" value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} className="mt-1.5" /></div>
                      <div><Label htmlFor="bathrooms">Bathrooms</Label><Input id="bathrooms" type="number" min="0" value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: e.target.value })} className="mt-1.5" /></div>
                      <div><Label htmlFor="area">Area (m²)</Label><Input id="area" type="number" min="0" value={form.area_sqm} onChange={(e) => setForm({ ...form, area_sqm: e.target.value })} className="mt-1.5" /></div>
                      <div><Label htmlFor="parking">Parking</Label><Input id="parking" type="number" min="0" value={form.parking} onChange={(e) => setForm({ ...form, parking: e.target.value })} className="mt-1.5" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><Label htmlFor="plot">Plot Size (m²)</Label><Input id="plot" type="number" min="0" value={form.plot_size} onChange={(e) => setForm({ ...form, plot_size: e.target.value })} className="mt-1.5" /></div>
                      <div className="flex items-center gap-2 pt-7"><Checkbox id="furnished" checked={form.furnished} onCheckedChange={(v) => setForm({ ...form, furnished: v === true })} /><Label htmlFor="furnished" className="cursor-pointer">Furnished</Label></div>
                    </div>
                  </div>

                  {/* Amenities */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm uppercase tracking-wide">Amenities & Features</h3>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {amenityOptions.map((amenity) => (
                        <div key={amenity} className="flex items-center gap-2">
                          <Checkbox id={`amenity-${amenity}`} checked={amenities.includes(amenity)} onCheckedChange={() => toggleAmenity(amenity)} />
                          <Label htmlFor={`amenity-${amenity}`} className="cursor-pointer text-sm font-normal">{amenity}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Location */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm uppercase tracking-wide">Location</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div><Label htmlFor="district">District *</Label><Select value={form.district} onValueChange={(v) => setForm({ ...form, district: v })}><SelectTrigger className="mt-1.5"><SelectValue placeholder="Select district" /></SelectTrigger><SelectContent>{districts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select></div>
                      <div><Label htmlFor="sector">Sector</Label><Input id="sector" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} placeholder="e.g. Nyarutarama" className="mt-1.5" /></div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div><Label htmlFor="street">Street Address</Label><Input id="street" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} placeholder="e.g. KG 9 Ave" className="mt-1.5" /></div>
                      <div><Label htmlFor="cell">Cell</Label><Input id="cell" value={form.cell} onChange={(e) => setForm({ ...form, cell: e.target.value })} placeholder="e.g. Nyarutarama Cell" className="mt-1.5" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><Label htmlFor="lat">Latitude</Label><Input id="lat" type="number" step="any" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} placeholder="-1.9577" className="mt-1.5" /></div>
                      <div><Label htmlFor="lng">Longitude</Label><Input id="lng" type="number" step="any" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} placeholder="30.1126" className="mt-1.5" /></div>
                    </div>
                  </div>

                  {/* Images */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm uppercase tracking-wide">Photos *</h3>
                    <div className="mt-1.5 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-8 text-center cursor-pointer hover:border-accent transition-colors" onClick={() => fileInputRef.current?.click()}>
                      {uploading ? (
                        <div className="flex flex-col items-center"><Loader2 className="h-8 w-8 text-accent animate-spin" /><p className="mt-2 text-sm text-slate-500">Uploading...</p></div>
                      ) : (
                        <>
                          <Upload className="h-8 w-8 text-slate-400 mx-auto" />
                          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Click to upload or drag and drop</p>
                          <p className="text-xs text-slate-400">PNG, JPG up to 10MB each</p>
                        </>
                      )}
                      <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={handleImageSelect} />
                    </div>
                    {images.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {images.map((img) => (
                          <div key={img.id} className="relative group aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                            <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                            <button type="button" onClick={() => removeImage(img.id)} className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"><X className="h-3.5 w-3.5" /></button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Contact */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm uppercase tracking-wide">Contact Information</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div><Label htmlFor="contactName">Contact Name</Label><Input id="contactName" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="Your name" className="mt-1.5" /></div>
                      <div><Label htmlFor="contactPhone">Contact Phone</Label><Input id="contactPhone" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} placeholder="+250 7XX XXX XXX" className="mt-1.5" /></div>
                    </div>
                    <div><Label htmlFor="contactEmail">Contact Email</Label><Input id="contactEmail" type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} placeholder="your@email.com" className="mt-1.5" /></div>
                  </div>

                  <Button type="submit" size="lg" className="w-full" disabled={submitting || uploading}>
                    {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Submitting...</> : <>Submit Listing<ArrowRight className="ml-2 h-4 w-4" /></>}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
