'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/components/site/navbar';
import { Footer } from '@/components/site/footer';
import { PropertyCard } from '@/components/site/property-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { fetchPropertyBySlug, fetchAgentById, fetchSimilarProperties, toggleFavorite, trackPropertyView, createAppointment, createConversation, createInquiry } from '@/queries';
import { getPropertyBySlug, getAgentById, getSimilarProperties } from '@/data';
import { formatPrice, formatNumber } from '@/utils';
import type { Property, Agent } from '@/types';
import {
  BedDouble, Bath, Maximize, Car, TreePalm, Waves, ShieldCheck, Sofa,
  MapPin, Eye, Heart, Share2, CheckCircle2, Star, Phone, Mail, Calendar,
  Navigation, ChevronLeft, ChevronRight, X, Loader2, ArrowLeft,
} from 'lucide-react';
import dynamic from 'next/dynamic';

const PropertyMap = dynamic(() => import('@/components/map/property-map'), {
  ssr: false,
  loading: () => <div className="h-64 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />,
});

export default function PropertyDetailsPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const { user } = useAuth();
  const { toast } = useToast();
  const [property, setProperty] = useState<Property | null>(null);
  const [agent, setAgent] = useState<Agent | null>(null);
  const [similar, setSimilar] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [liked, setLiked] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [visitDialog, setVisitDialog] = useState(false);
  const [messageDialog, setMessageDialog] = useState(false);
  const [visitForm, setVisitForm] = useState({ date: '', time: '', notes: '' });
  const [visitSubmitting, setVisitSubmitting] = useState(false);
  const [messageForm, setMessageForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [messageSubmitting, setMessageSubmitting] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    if (property) document.title = `${property.title} | Rwanda Prop`;
  }, [property]);

  const jsonLd = useMemo(() => {
    if (!property) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: property.title,
      description: property.description || undefined,
      image: property.images[0]?.url || undefined,
      offers: { '@type': 'Offer', price: property.price, priceCurrency: property.currency || 'RWF' },
      address: { '@type': 'PostalAddress', addressLocality: property.sector, addressRegion: property.district, addressCountry: 'RW' },
    };
  }, [property]);

  useEffect(() => {
    (async () => {
      let prop = await fetchPropertyBySlug(slug);
      if (!prop) prop = getPropertyBySlug(slug) ?? null;
      setProperty(prop);
      if (prop) {
        try { await trackPropertyView(prop.id); } catch { /* ignore */ }
        let ag = prop.agentId ? await fetchAgentById(prop.agentId) : null;
        if (!ag) ag = getAgentById(prop.agentId) ?? null;
        setAgent(ag);
        let sim = await fetchSimilarProperties(prop);
        if (sim.length === 0) sim = getSimilarProperties(prop);
        setSimilar(sim);
      }
      setLoading(false);
    })();
  }, [slug]);

  const handleFavorite = async () => {
    if (!user) { toast({ title: 'Sign in required', description: 'Please sign in to save properties.', variant: 'destructive' }); return; }
    if (!property) return;
    setFavLoading(true);
    const isFav = await toggleFavorite(user.id, property.id);
    setLiked(isFav);
    setFavLoading(false);
    toast({ title: isFav ? 'Saved' : 'Removed', description: isFav ? 'Added to favorites.' : 'Removed from favorites.' });
  };

  const handleShare = async () => {
    if (typeof window !== 'undefined' && property) {
      try { await navigator.clipboard.writeText(window.location.href); setShareCopied(true); setTimeout(() => setShareCopied(false), 2000); toast({ title: 'Link copied' }); } catch { toast({ title: 'Share', description: window.location.href }); }
    }
  };

  const handleScheduleVisit = async () => {
    if (!user) { toast({ title: 'Sign in required', variant: 'destructive' }); setVisitDialog(false); return; }
    if (!property || !visitForm.date || !visitForm.time) { toast({ title: 'Missing fields', variant: 'destructive' }); return; }
    setVisitSubmitting(true);
    const { error } = await createAppointment({ userId: user.id, propertyId: property.id, agentId: property.agentId || undefined, date: visitForm.date, time: visitForm.time, notes: visitForm.notes });
    setVisitSubmitting(false);
    if (error) { toast({ title: 'Error', description: error, variant: 'destructive' }); } else { toast({ title: 'Visit scheduled' }); setVisitDialog(false); setVisitForm({ date: '', time: '', notes: '' }); }
  };

  const handleSendMessage = async () => {
    if (!user) { toast({ title: 'Sign in required', variant: 'destructive' }); setMessageDialog(false); return; }
    if (!property || !messageForm.message.trim()) { toast({ title: 'Missing fields', variant: 'destructive' }); return; }
    setMessageSubmitting(true);
    const recipientId = property.agentId || '';
    if (recipientId) {
      await createConversation({ userId: user.id, recipientId, propertyId: property.id, subject: `Inquiry: ${property.title}`, initialMessage: messageForm.message });
    }
    await createInquiry({ userId: user.id, propertyId: property.id, recipientId: recipientId || undefined, type: 'message', message: messageForm.message, contactPhone: messageForm.phone, contactEmail: messageForm.email });
    setMessageSubmitting(false);
    toast({ title: 'Message sent' });
    setMessageDialog(false);
    setMessageForm({ name: '', email: '', phone: '', message: '' });
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center pt-20">
          <Loader2 className="h-8 w-8 text-slate-400 animate-spin" />
        </main>
        <Footer />
      </>
    );
  }

  if (!property) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-center">
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Property Not Found</h1>
            <p className="mt-4 text-slate-500">The property you&apos;re looking for doesn&apos;t exist or has been removed.</p>
            <Button asChild className="mt-6"><Link href="/buy"><ArrowLeft className="mr-2 h-4 w-4" />Back to Search</Link></Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const features = [
    { icon: BedDouble, label: 'Bedrooms', value: String(property.bedrooms), show: property.bedrooms > 0 },
    { icon: Bath, label: 'Bathrooms', value: String(property.bathrooms), show: property.bathrooms > 0 },
    { icon: Maximize, label: 'Land Size', value: `${property.landSize} m²`, show: property.landSize > 0 },
    { icon: Car, label: 'Parking', value: String(property.parking), show: property.parking > 0 },
    { icon: Sofa, label: 'Furnished', value: property.furnished ? 'Yes' : 'No', show: true },
    { icon: ShieldCheck, label: 'Security', value: property.security ? 'Yes' : 'No', show: true },
    { icon: TreePalm, label: 'Garden', value: property.garden ? 'Yes' : 'No', show: true },
    { icon: Waves, label: 'Pool', value: property.pool ? 'Yes' : 'No', show: true },
  ].filter((f) => f.show);

  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        {/* Breadcrumb */}
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 pb-2">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Link href="/" className="hover:text-accent transition-colors">Home</Link>
            <span>/</span>
            <Link href="/buy" className="hover:text-accent transition-colors">Buy</Link>
            <span>/</span>
            <span className="text-slate-900 dark:text-white font-medium truncate max-w-[200px]">{property.title}</span>
          </div>
        </div>

        {/* Title + Actions */}
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {property.verified && <Badge className="bg-blue-500 gap-1"><CheckCircle2 className="h-3 w-3" />Verified</Badge>}
                {property.featured && <Badge className="bg-amber-500">Featured</Badge>}
                <Badge variant="secondary" className="capitalize">{property.type}</Badge>
                <Badge variant={property.status === 'for-sale' ? 'default' : 'outline'} className={property.status === 'for-rent' ? 'border-blue-500 text-blue-600' : ''}>
                  {property.status === 'for-sale' ? 'For Sale' : 'For Rent'}
                </Badge>
              </div>
              <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl">{property.title}</h1>
              <div className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <MapPin className="h-4 w-4 text-accent" />
                {property.address || `${property.sector}, ${property.district}`}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={handleFavorite} disabled={favLoading} className="gap-1.5">
                {favLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className={`h-4 w-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />}
                {liked ? 'Saved' : 'Save'}
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare} className="gap-1.5">
                {shareCopied ? <><CheckCircle2 className="h-4 w-4 text-emerald-500" />Copied</> : <><Share2 className="h-4 w-4" />Share</>}
              </Button>
            </div>
          </div>
        </div>

        {/* Image Gallery */}
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 auto-rows-[200px] sm:auto-rows-[220px]">
            {/* Main image */}
            <div
              className="relative col-span-1 sm:col-span-2 lg:col-span-2 lg:row-span-2 overflow-hidden rounded-2xl cursor-pointer group"
              onClick={() => setLightbox(true)}
            >
              {property.images[activeImage]?.url ? (
                <Image src={property.images[activeImage].url} alt={property.images[activeImage].alt ?? property.title} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : (
                <div className="flex h-full items-center justify-center bg-slate-200 dark:bg-slate-800 text-slate-400">No image</div>
              )}
              <div className="absolute bottom-3 left-3 rounded-full bg-black/60 backdrop-blur-sm px-3 py-1 text-xs font-medium text-white">
                {activeImage + 1} / {property.images.length}
              </div>
              {/* Nav arrows on main image */}
              {property.images.length > 1 && (
                <>
                  <button className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60" onClick={(e) => { e.stopPropagation(); setActiveImage((p) => p === 0 ? property.images.length - 1 : p - 1); }}>
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60" onClick={(e) => { e.stopPropagation(); setActiveImage((p) => p === property.images.length - 1 ? 0 : p + 1); }}>
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            {/* Thumbnail images */}
            {property.images.slice(1, 5).map((img, i) => (
              <div
                key={img.id}
                className="relative overflow-hidden rounded-2xl cursor-pointer group"
                onClick={() => setActiveImage(i + 1)}
              >
                <Image src={img.url} alt={img.alt} fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                {i === 3 && property.images.length > 5 && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <span className="text-white font-semibold text-sm">+{property.images.length - 5} photos</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Price + Features */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <span className="text-3xl font-bold text-slate-900 dark:text-white">{formatPrice(property.price, property.currency)}</span>
                    {property.status === 'for-rent' && <span className="text-slate-500 dark:text-slate-400 text-sm">/month</span>}
                  </div>
                  <span className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                    <Eye className="h-4 w-4" />{formatNumber(property.views)} views
                  </span>
                </div>
                <Separator className="my-5" />
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {features.map((f) => {
                    const Icon = f.icon;
                    return (
                      <div key={f.label} className="flex flex-col items-center text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                        <Icon className="h-5 w-5 text-accent mb-1.5" />
                        <span className="text-lg font-semibold text-slate-900 dark:text-white">{f.value}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{f.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">About This Property</h2>
                <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed text-sm">{property.description || 'No description provided.'}</p>
              </div>

              {/* Amenities */}
              {property.amenities.length > 0 && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Amenities & Features</h2>
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {property.amenities.map((amenity) => (
                      <div key={amenity} className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                        <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                        {amenity}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Location */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Location</h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-accent" />
                  {property.address || `${property.sector}, ${property.district}`}
                </p>
                <div className="mt-4 overflow-hidden rounded-xl">
                  {property.lat && property.lng && Number(property.lat) !== 0 ? (
                    <PropertyMap properties={[property]} height="280px" />
                  ) : (
                    <div className="flex items-center justify-center h-64 rounded-xl bg-slate-100 dark:bg-slate-800">
                      <div className="text-center">
                        <MapPin className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto" />
                        <p className="mt-2 text-sm text-slate-400">Location not available</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                {/* Agent card */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
                  {agent && (
                    <div className="flex items-center gap-3 mb-5">
                      <div className="relative">
                        {agent.avatar ? (
                          <img src={agent.avatar} alt={agent.name} className="h-14 w-14 rounded-full object-cover" />
                        ) : (
                          <div className="h-14 w-14 rounded-full bg-gradient-to-br from-accent to-teal-600 flex items-center justify-center text-lg font-bold text-white">{agent.name[0]}</div>
                        )}
                        {agent.verified && (
                          <div className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 border-2 border-white dark:border-slate-900">
                            <CheckCircle2 className="h-3 w-3 text-white" />
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white text-sm">{agent.name}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{agent.agency}</p>
                        {agent.rating > 0 && (
                          <div className="flex items-center gap-1 mt-0.5">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{agent.rating}</span>
                            <span className="text-xs text-slate-400">({agent.reviewCount})</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="space-y-2.5">
                    <Button className="w-full" size="default" onClick={() => setVisitDialog(true)}>
                      <Calendar className="mr-2 h-4 w-4" />Schedule a Visit
                    </Button>
                    <Button variant="outline" className="w-full" size="default" onClick={() => setMessageDialog(true)}>
                      <Mail className="mr-2 h-4 w-4" />Send Message
                    </Button>
                    {agent?.phone && (
                      <Button variant="outline" className="w-full" size="default" asChild>
                        <a href={`tel:${agent.phone}`}><Phone className="mr-2 h-4 w-4" />Call Agent</a>
                      </Button>
                    )}
                  </div>
                </div>

                {/* Mortgage Calculator */}
                <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 p-5 shadow-sm">
                  <h3 className="font-display text-sm font-semibold text-white">Mortgage Calculator</h3>
                  <p className="mt-1 text-xs text-slate-400">Estimated monthly payment</p>
                  <div className="mt-3 rounded-xl bg-white/10 p-3">
                    <p className="text-2xl font-bold text-white">{formatPrice(Math.round(property.price * 0.8 * 0.014), 'RWF')}</p>
                    <p className="text-xs text-slate-400 mt-1">80% financing · 20 years · 1.4% monthly</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Similar Properties */}
          {similar.length > 0 && (
            <div className="mt-12">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white mb-5">Similar Properties</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {similar.map((p) => <PropertyCard key={p.id} property={p} />)}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Schedule Visit Dialog */}
      <Dialog open={visitDialog} onOpenChange={setVisitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule a Visit</DialogTitle>
            <DialogDescription>Select your preferred date and time.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label htmlFor="visit-date">Date</Label><Input id="visit-date" type="date" min={new Date().toISOString().split('T')[0]} value={visitForm.date} onChange={(e) => setVisitForm({ ...visitForm, date: e.target.value })} className="mt-1.5" /></div>
            <div><Label htmlFor="visit-time">Time</Label><Input id="visit-time" type="time" value={visitForm.time} onChange={(e) => setVisitForm({ ...visitForm, time: e.target.value })} className="mt-1.5" /></div>
            <div><Label htmlFor="visit-notes">Notes</Label><Textarea id="visit-notes" value={visitForm.notes} onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })} placeholder="Any special requests..." className="mt-1.5 min-h-[80px]" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVisitDialog(false)}>Cancel</Button>
            <Button onClick={handleScheduleVisit} disabled={visitSubmitting}>{visitSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Message Dialog */}
      <Dialog open={messageDialog} onOpenChange={setMessageDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send a Message</DialogTitle>
            <DialogDescription>Inquire about this property.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Name</Label><Input value={messageForm.name} onChange={(e) => setMessageForm({ ...messageForm, name: e.target.value })} className="mt-1.5" /></div>
              <div><Label>Phone</Label><Input value={messageForm.phone} onChange={(e) => setMessageForm({ ...messageForm, phone: e.target.value })} className="mt-1.5" /></div>
            </div>
            <div><Label>Email</Label><Input type="email" value={messageForm.email} onChange={(e) => setMessageForm({ ...messageForm, email: e.target.value })} className="mt-1.5" /></div>
            <div><Label>Message</Label><Textarea value={messageForm.message} onChange={(e) => setMessageForm({ ...messageForm, message: e.target.value })} placeholder="I'm interested in this property..." className="mt-1.5 min-h-[100px]" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMessageDialog(false)}>Cancel</Button>
            <Button onClick={handleSendMessage} disabled={messageSubmitting}>{messageSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Send</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95" onClick={() => setLightbox(false)}>
          <button className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors" onClick={() => setLightbox(false)}>
            <X className="h-5 w-5" />
          </button>
          <button className="absolute left-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors" onClick={(e) => { e.stopPropagation(); setActiveImage((p) => p === 0 ? property.images.length - 1 : p - 1); }}>
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div className="relative h-[80vh] w-[85vw] max-w-5xl">
            {property.images[activeImage]?.url ? (
              <Image src={property.images[activeImage].url} alt={property.images[activeImage]?.alt ?? property.title} fill sizes="85vw" className="object-contain" />
            ) : (
              <div className="flex h-full items-center justify-center bg-slate-800 text-slate-400 rounded-2xl">No image available</div>
            )}
          </div>
          <button className="absolute right-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors" onClick={(e) => { e.stopPropagation(); setActiveImage((p) => p === property.images.length - 1 ? 0 : p + 1); }}>
            <ChevronRight className="h-6 w-6" />
          </button>
          <div className="absolute bottom-6 text-sm text-white/60">{activeImage + 1} / {property.images.length}</div>
        </div>
      )}

      <Footer />
    </>
  );
}
