'use client';

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { DashboardShell } from '@/Frontend/components/dashboard/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Button } from '@/Frontend/components/ui/button';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Textarea } from '@/Frontend/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Frontend/components/ui/select';
import { Badge } from '@/Frontend/components/ui/badge';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useToast } from '@/Frontend/hooks/use-toast';
import { createPropertyListing, uploadPropertyImage } from '@/Backend/queries';
import {
  Home, DollarSign, Bed, MapPin, Camera, CheckCircle2, Upload,
  Loader2, ArrowLeft, ArrowRight, X, Image as ImageIcon,
} from 'lucide-react';

const DISTRICTS = [
  'Gasabo', 'Kicukiro', 'Nyarugenge',
  'Huye', 'Muhanga', 'Nyagatare', 'Rubavu', 'Musanze', 'Rulindo',
];

const PROPERTY_TYPES = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'house', label: 'House' },
  { value: 'villa', label: 'Villa' },
  { value: 'land', label: 'Land' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'office', label: 'Office' },
  { value: 'studio', label: 'Studio' },
];

const AMENITIES_LIST = [
  'Swimming Pool', 'Garden', 'Parking', 'Security', 'CCTV',
  'Backup Generator', 'Borehole Water', 'Solar Water Heating',
  'Air Conditioning', 'Fiber Internet', 'Elevator', 'Gym',
  'Gated Community', 'Playground', 'Electric Fence', 'Smart Home',
  'Furnished', 'Concierge', 'Rooftop', 'Balcony',
];

export default function NewPropertyPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('for-sale');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('RWF');
  const [district, setDistrict] = useState('');
  const [sector, setSector] = useState('');
  const [street, setStreet] = useState('');
  const [bedrooms, setBedrooms] = useState('0');
  const [bathrooms, setBathrooms] = useState('0');
  const [area, setArea] = useState('');
  const [furnished, setFurnished] = useState(false);
  const [parking, setParking] = useState('0');
  const [amenities, setAmenities] = useState<string[]>([]);
  const [images, setImages] = useState<Array<{ id: string; url: string; alt: string }>>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  const toggleAmenity = (a: string) => {
    setAmenities((prev) => prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]);
  };

  const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user) return;
    setUploadingImage(true);

    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: 'File too large', description: `${file.name} exceeds 5MB limit.`, variant: 'destructive' });
        continue;
      }
      const { url, error } = await uploadPropertyImage(user.id, file);
      if (error) {
        toast({ title: 'Upload failed', description: error, variant: 'destructive' });
      } else if (url) {
        setImages((prev) => [...prev, { id: `img-${Date.now()}-${Math.random().toString(36).slice(2)}`, url, alt: file.name }]);
      }
    }

    setUploadingImage(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [user, toast]);

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const generateSlug = (t: string) =>
    t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36);

  const handleSubmit = async () => {
    if (!user) return;
    if (!title.trim()) { toast({ title: 'Required', description: 'Property title is required.', variant: 'destructive' }); return; }
    if (!type) { toast({ title: 'Required', description: 'Please select a property type.', variant: 'destructive' }); return; }
    if (!price || Number(price) <= 0) { toast({ title: 'Required', description: 'Please enter a valid price.', variant: 'destructive' }); return; }
    if (!district) { toast({ title: 'Required', description: 'Please select a district.', variant: 'destructive' }); return; }

    setLoading(true);
    const { error } = await createPropertyListing({
      user_id: user.id,
      title: title.trim(),
      slug: generateSlug(title.trim()),
      description: description.trim(),
      type,
      status,
      price: Number(price),
      currency,
      district,
      sector: sector.trim(),
      street: street.trim(),
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      area_sqm: Number(area) || 0,
      furnished,
      parking: Number(parking),
      amenities,
      images,
    });
    setLoading(false);

    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Property listed!', description: 'Your property has been created successfully.' });
      router.push('/dashboard/properties');
    }
  };

  return (
    <DashboardShell
      title="List a Property"
      description="Create a new property listing"
      action={
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/properties"><ArrowLeft className="mr-1.5 h-4 w-4" />Back to Properties</Link>
        </Button>
      }
    >
      {/* Mobile Step Indicator */}
      <div className="flex items-center justify-center gap-2 mb-6 sm:hidden">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
              step === s ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' :
              step > s ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
            }`}>{s}</div>
            {s < 4 && <div className={`w-6 h-0.5 ${step > s ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`} />}
          </div>
        ))}
      </div>

      <div className="flex gap-8">
        {/* Left sidebar — step indicator (desktop) */}
        <div className="hidden lg:block w-56 shrink-0">
          <div className="sticky top-24 space-y-1">
            {[
              { n: 1, label: 'Details', icon: Home },
              { n: 2, label: 'Location & Price', icon: MapPin },
              { n: 3, label: 'Features', icon: CheckCircle2 },
              { n: 4, label: 'Photos', icon: Camera },
            ].map(({ n, label, icon: Icon }) => (
              <button
                key={n}
                onClick={() => setStep(n)}
                className={`flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm font-medium transition-colors text-left ${
                  step === n ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' :
                  step > n ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Main form */}
        <div className="flex-1 max-w-2xl">
          {/* Step 1: Details */}
          {step === 1 && (
            <Card className="shadow-soft">
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><Home className="h-4 w-4 text-slate-400" />Property Details</CardTitle></CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Modern 3-Bedroom House in Nyarutarama" className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe your property in detail..." className="mt-1.5 min-h-[120px]" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Property Type *</Label>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select type" /></SelectTrigger>
                      <SelectContent>
                        {PROPERTY_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Listing Type *</Label>
                    <Select value={status} onValueChange={setStatus}>
                      <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="for-sale">For Sale</SelectItem>
                        <SelectItem value="for-rent">For Rent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <Label>Bedrooms</Label>
                    <Input type="number" min="0" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Bathrooms</Label>
                    <Input type="number" min="0" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Area (m²)</Label>
                    <Input type="number" min="0" value={area} onChange={(e) => setArea(e.target.value)} placeholder="0" className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Parking</Label>
                    <Input type="number" min="0" value={parking} onChange={(e) => setParking(e.target.value)} className="mt-1.5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Location & Price */}
          {step === 2 && (
            <Card className="shadow-soft">
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400" />Location & Pricing</CardTitle></CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>District *</Label>
                    <Select value={district} onValueChange={setDistrict}>
                      <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select district" /></SelectTrigger>
                      <SelectContent>
                        {DISTRICTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="sector">Sector / Neighborhood</Label>
                    <Input id="sector" value={sector} onChange={(e) => setSector(e.target.value)} placeholder="e.g. Nyarutarama" className="mt-1.5" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="street">Street Address</Label>
                  <Input id="street" value={street} onChange={(e) => setStreet(e.target.value)} placeholder="e.g. KG 11 Ave" className="mt-1.5" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Price *</Label>
                    <Input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 50000000" className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Currency</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="RWF">RWF (Rwandan Franc)</SelectItem>
                        <SelectItem value="USD">USD (US Dollar)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {price && (
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800/50 p-3">
                    <p className="text-sm text-slate-500">Price</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {currency === 'RWF' ? 'RWF ' : '$ '}{Number(price).toLocaleString()}
                      {status === 'for-rent' && <span className="text-sm font-normal text-slate-400">/month</span>}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 3: Features & Amenities */}
          {step === 3 && (
            <Card className="shadow-soft">
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-slate-400" />Features & Amenities</CardTitle></CardHeader>
              <CardContent className="space-y-5">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setFurnished(!furnished)}
                    className={`flex h-6 w-11 items-center rounded-full transition-colors ${furnished ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                  >
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full bg-white shadow transition-transform ${furnished ? 'translate-x-5.5 ml-0.5' : 'translate-x-0.5'}`} />
                  </button>
                  <Label className="cursor-pointer">Fully Furnished</Label>
                </div>
                <div>
                  <Label className="mb-3 block">Amenities <span className="text-slate-400 font-normal">({amenities.length} selected)</span></Label>
                  <div className="flex flex-wrap gap-2">
                    {AMENITIES_LIST.map((a) => (
                      <button
                        key={a}
                        onClick={() => toggleAmenity(a)}
                        className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                          amenities.includes(a)
                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Photos */}
          {step === 4 && (
            <Card className="shadow-soft">
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><Camera className="h-4 w-4 text-slate-400" />Property Photos <span className="text-slate-400 font-normal">({images.length} uploaded)</span></CardTitle></CardHeader>
              <CardContent className="space-y-5">
                <div
                  className="rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-8 text-center cursor-pointer hover:border-accent transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploadingImage ? (
                    <Loader2 className="h-8 w-8 text-slate-400 mx-auto animate-spin" />
                  ) : (
                    <>
                      <ImageIcon className="h-8 w-8 text-slate-400 mx-auto" />
                      <p className="mt-3 text-sm text-slate-500">Click to upload photos</p>
                      <p className="text-xs text-slate-400">JPG, PNG up to 5MB each</p>
                    </>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png" multiple className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                </div>

                {images.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {images.map((img) => (
                      <div key={img.id} className="relative group aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                        <button
                          onClick={() => removeImage(img.id)}
                          className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-6">
            <Button variant="outline" onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1}>
              <ArrowLeft className="mr-1.5 h-4 w-4" />Previous
            </Button>
            {step < 4 ? (
              <Button onClick={() => setStep(Math.min(4, step + 1))}>
                Next<ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                {loading ? 'Publishing...' : 'Publish Listing'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
