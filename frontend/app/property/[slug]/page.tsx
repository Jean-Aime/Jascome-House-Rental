'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { PropertyCard } from '@/Frontend/components/site/property-card';
import { Button } from '@/Frontend/components/ui/button';
import { Badge } from '@/Frontend/components/ui/badge';
import { Separator } from '@/Frontend/components/ui/separator';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Textarea } from '@/Frontend/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/Frontend/components/ui/dialog';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchPropertyBySlug, fetchAgentById, fetchSimilarProperties, toggleFavorite, trackPropertyView, createAppointment, createConversation, createInquiry } from '@/Backend/queries';
import { getPropertyBySlug, getAgentById, getSimilarProperties } from '@/Backend/data';
import { formatPrice, formatNumber } from '@/Frontend/utils';
import type { Property, Agent } from '@/Frontend/types';
import { BedDouble, Bath, Maximize, Car, TreePalm, Waves, ShieldCheck, Sofa, MapPin, Eye, Heart, Share2, CheckCircle2, Star, Phone, Mail, Calendar, School, Hospital, ShoppingBag, Navigation, ChevronLeft, ChevronRight, X, Loader2 } from 'lucide-react';
import dynamic from 'next/dynamic';
const PropertyMap = dynamic(() => import('@/Frontend/components/map/property-map'), { ssr: false, loading: () => <div className="h-64 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" /> });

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
    (async () => {
      let prop = await fetchPropertyBySlug(slug);
      if (!prop) prop = getPropertyBySlug(slug) ?? null;
      setProperty(prop);
      if (prop) {
        await trackPropertyView(prop.id);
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
    if (!user) {
      toast({ title: 'Sign in required', description: 'Please sign in to save properties.', variant: 'destructive' });
      return;
    }
    if (!property) return;
    setFavLoading(true);
    const isFav = await toggleFavorite(user.id, property.id);
    setLiked(isFav);
    setFavLoading(false);
    toast({ title: isFav ? 'Saved' : 'Removed', description: isFav ? 'Property added to your favorites.' : 'Property removed from favorites.' });
  };

  const handleShare = async () => {
    if (typeof window !== 'undefined' && property) {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2000);
        toast({ title: 'Link copied', description: 'Property link copied to clipboard.' });
      } catch {
        toast({ title: 'Share', description: url });
      }
    }
  };

  const handleScheduleVisit = async () => {
    if (!user) {
      toast({ title: 'Sign in required', description: 'Please sign in to schedule a visit.', variant: 'destructive' });
      setVisitDialog(false);
      return;
    }
    if (!property || !visitForm.date || !visitForm.time) {
      toast({ title: 'Missing fields', description: 'Please select a date and time.', variant: 'destructive' });
      return;
    }
    setVisitSubmitting(true);
    const { error } = await createAppointment({
      userId: user.id,
      propertyId: property.id,
      agentId: property.agentId || undefined,
      date: visitForm.date,
      time: visitForm.time,
      notes: visitForm.notes,
    });
    setVisitSubmitting(false);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Visit scheduled', description: 'Your visit request has been submitted. The agent will contact you to confirm.' });
      setVisitDialog(false);
      setVisitForm({ date: '', time: '', notes: '' });
    }
  };

  const handleSendMessage = async () => {
    if (!user) {
      toast({ title: 'Sign in required', description: 'Please sign in to send a message.', variant: 'destructive' });
      setMessageDialog(false);
      return;
    }
    if (!property || !messageForm.message.trim()) {
      toast({ title: 'Missing fields', description: 'Please enter a message.', variant: 'destructive' });
      return;
    }
    setMessageSubmitting(true);
    const recipientId = property.agentId || '';
    if (recipientId) {
      const { error: msgError } = await createConversation({
        userId: user.id,
        recipientId,
        propertyId: property.id,
        subject: `Inquiry about ${property.title}`,
        initialMessage: messageForm.message,
      });
      if (msgError) {
        toast({ title: 'Error', description: msgError, variant: 'destructive' });
        setMessageSubmitting(false);
        return;
      }
    }
    const { error: inqError } = await createInquiry({
      userId: user.id,
      propertyId: property.id,
      recipientId: recipientId || undefined,
      type: 'message',
      message: messageForm.message,
      contactPhone: messageForm.phone,
      contactEmail: messageForm.email,
    });
    setMessageSubmitting(false);
    if (inqError) {
      toast({ title: 'Error', description: inqError, variant: 'destructive' });
    } else {
      toast({ title: 'Message sent', description: 'Your inquiry has been sent to the listing owner.' });
      setMessageDialog(false);
      setMessageForm({ name: '', email: '', phone: '', message: '' });
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center pt-20"><Loader2 className="h-8 w-8 text-slate-400 animate-spin" /></main>
        <Footer />
      </>
    );
  }

  if (!property) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-center"><h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Property Not Found</h1><p className="mt-4 text-slate-500 dark:text-slate-400">The property you&apos;re looking for doesn&apos;t exist or has been removed.</p><Button asChild className="mt-6"><Link href="/buy">Back to Search</Link></Button></div>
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

  // Dynamic page title
  useEffect(() => {
    if (property) {
      document.title = `${property.title} | Rwanda Digital Property Marketplace`;
    }
  }, [property]);

  // JSON-LD structured data
  const jsonLd = useMemo(() => {
    if (!property) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: property.title,
      description: property.description || undefined,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      image: property.images[0]?.url || undefined,
      offers: {
        '@type': 'Offer',
        price: property.price,
        priceCurrency: property.currency || 'RWF',
        availability: 'https://schema.org/InStock',
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: property.sector || undefined,
        addressRegion: property.district || undefined,
        addressCountry: 'RW',
      },
      ...(property.bedrooms > 0 ? { numberOfRooms: property.bedrooms } : {}),
      ...(agent ? {
        agent: {
          '@type': 'RealEstateAgent',
          name: agent.name,
          ...(agent.email ? { email: agent.email } : {}),
          ...(agent.phone ? { telephone: agent.phone } : {}),
          ...(agent.agency ? { worksFor: { '@type': 'Organization', name: agent.agency } } : {}),
        },
      } : {}),
    };
  }, [property, agent]);

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Link href="/" className="hover:text-accent">Home</Link><span>/</span><Link href="/buy" className="hover:text-accent">Buy</Link><span>/</span><span className="text-slate-900 dark:text-white font-medium truncate">{property.title}</span>
          </div>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {property.verified && <Badge className="bg-blue-500 gap-1"><CheckCircle2 className="h-3 w-3" />Verified</Badge>}
                {property.featured && <Badge className="bg-amber-500">Featured</Badge>}
                <Badge variant="secondary" className="capitalize">{property.type}</Badge>
              </div>
              <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl lg:text-4xl">{property.title}</h1>
              <div className="mt-2 flex items-center gap-2 text-slate-500 dark:text-slate-400"><MapPin className="h-4 w-4" />{property.address}</div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleFavorite} disabled={favLoading}>
                {favLoading ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Heart className={`mr-1.5 h-4 w-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />}
                {liked ? 'Saved' : 'Save'}
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare}>
                {shareCopied ? <><CheckCircle2 className="mr-1.5 h-4 w-4 text-emerald-500" />Copied!</> : <><Share2 className="mr-1.5 h-4 w-4" />Share</>}
              </Button>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 lg:gap-2">
            <div className="relative col-span-1 lg:col-span-2 lg:row-span-2 aspect-[4/3] lg:aspect-auto overflow-hidden rounded-2xl cursor-pointer group" onClick={() => setLightbox(true)}>
              {property.images[activeImage]?.url ? (
                <Image src={property.images[activeImage]?.url ?? ''} alt={property.images[activeImage]?.alt ?? property.title} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : (
                <div className="flex h-full items-center justify-center bg-slate-200 dark:bg-slate-800 text-slate-400">No image</div>
              )}
              <div className="absolute bottom-4 left-4 rounded-full bg-black/50 backdrop-blur-md px-3 py-1.5 text-sm text-white">{activeImage + 1} / {property.images.length}</div>
            </div>
            {property.images.slice(1, 5).map((img, i) => (
              <div key={img.id} className="relative aspect-[4/3] overflow-hidden rounded-2xl cursor-pointer group" onClick={() => setActiveImage(i + 1)}>
                <Image src={img.url} alt={img.alt} fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                {i === 3 && property.images.length > 5 && <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm"><span className="text-white font-semibold">+{property.images.length - 5} photos</span></div>}
              </div>
            ))}
          </div>
        </div>

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-8">
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-soft">
                <div className="flex items-center justify-between">
                  <div><span className="text-3xl font-bold text-slate-900 dark:text-white">{formatPrice(property.price, property.currency)}</span>{property.status === 'for-rent' && <span className="text-slate-500 dark:text-slate-400">/month</span>}</div>
                  <span className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400"><Eye className="h-4 w-4" />{formatNumber(property.views)} views</span>
                </div>
                <Separator className="my-6" />
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {features.map((f) => { const Icon = f.icon; return (
                    <div key={f.label} className="flex flex-col items-center text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <Icon className="h-5 w-5 text-slate-400 mb-2" /><span className="text-lg font-semibold text-slate-900 dark:text-white">{f.value}</span><span className="text-xs text-slate-500 dark:text-slate-400">{f.label}</span>
                    </div>
                  ); })}
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-soft">
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">About This Property</h2>
                <p className="mt-4 text-slate-600 dark:text-slate-300 leading-relaxed">{property.description || 'No description provided.'}</p>
                {property.amenities.length > 0 && (
                  <div className="mt-6"><h3 className="font-semibold text-slate-900 dark:text-white mb-3">Amenities & Features</h3><div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{property.amenities.map((amenity) => (<div key={amenity} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />{amenity}</div>))}</div></div>
                )}
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-soft">
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">Location</h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400"><MapPin className="inline h-4 w-4 mr-1" />{property.address || `${property.sector}, ${property.district}`}</p>
                <div className="mt-4 overflow-hidden rounded-xl">
                  {property.lat && property.lng && Number(property.lat) !== 0 ? (
                    <PropertyMap
                      properties={[property]}
                      height="300px"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-64 rounded-xl bg-slate-200 dark:bg-slate-800">
                      <div className="text-center">
                        <MapPin className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto" />
                        <p className="mt-2 text-sm text-slate-400">Location not available</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {similar.length > 0 && (
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white mb-4">Similar Properties</h2>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">{similar.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
                </div>
              )}
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-soft">
                  {agent && (
                    <div className="flex items-center gap-4 mb-6">
                      <div className="relative">
                        {agent.avatar ? <img src={agent.avatar} alt={agent.name} className="h-16 w-16 rounded-full object-cover" /> : <div className="h-16 w-16 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xl font-bold text-slate-500">{agent.name[0]}</div>}
                        {agent.verified && <div className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 border-2 border-white dark:border-slate-900"><CheckCircle2 className="h-3 w-3 text-white" /></div>}
                      </div>
                      <div><h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">{agent.name}</h3><p className="text-sm text-slate-500 dark:text-slate-400">{agent.agency}</p></div>
                    </div>
                  )}
                  <div className="space-y-3">
                    <Button className="w-full" size="lg" onClick={() => setVisitDialog(true)}><Calendar className="mr-2 h-4 w-4" />Schedule a Visit</Button>
                    <Button variant="outline" className="w-full" size="lg" onClick={() => setMessageDialog(true)}><Mail className="mr-2 h-4 w-4" />Send Message</Button>
                    {agent?.phone && <Button variant="outline" className="w-full" size="lg" asChild><a href={`tel:${agent.phone}`}><Phone className="mr-2 h-4 w-4" />Call Agent</a></Button>}
                  </div>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 shadow-soft">
                  <h3 className="font-display text-base font-semibold text-white">Mortgage Calculator</h3>
                  <p className="mt-1 text-sm text-slate-300">Estimate your monthly payments</p>
                  <div className="mt-4 rounded-xl bg-white/10 p-4">
                    <p className="text-sm text-slate-300">Monthly Payment</p>
                    <p className="mt-1 text-2xl font-bold text-white">{formatPrice(Math.round(property.price * 0.8 * 0.014), 'RWF')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Schedule Visit Dialog */}
      <Dialog open={visitDialog} onOpenChange={setVisitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule a Visit</DialogTitle>
            <DialogDescription>Select your preferred date and time to visit this property.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label htmlFor="visit-date">Preferred Date</Label><Input id="visit-date" type="date" min={new Date().toISOString().split('T')[0]} value={visitForm.date} onChange={(e) => setVisitForm({ ...visitForm, date: e.target.value })} className="mt-1.5" /></div>
            <div><Label htmlFor="visit-time">Preferred Time</Label><Input id="visit-time" type="time" value={visitForm.time} onChange={(e) => setVisitForm({ ...visitForm, time: e.target.value })} className="mt-1.5" /></div>
            <div><Label htmlFor="visit-notes">Notes (optional)</Label><Textarea id="visit-notes" value={visitForm.notes} onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })} placeholder="Any special requests or questions..." className="mt-1.5 min-h-[80px]" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVisitDialog(false)}>Cancel</Button>
            <Button onClick={handleScheduleVisit} disabled={visitSubmitting}>{visitSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Confirm Visit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Message Dialog */}
      <Dialog open={messageDialog} onOpenChange={setMessageDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send a Message</DialogTitle>
            <DialogDescription>Send an inquiry about this property to the listing owner.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label htmlFor="msg-name">Your Name</Label><Input id="msg-name" value={messageForm.name} onChange={(e) => setMessageForm({ ...messageForm, name: e.target.value })} className="mt-1.5" /></div>
              <div><Label htmlFor="msg-phone">Phone</Label><Input id="msg-phone" value={messageForm.phone} onChange={(e) => setMessageForm({ ...messageForm, phone: e.target.value })} className="mt-1.5" /></div>
            </div>
            <div><Label htmlFor="msg-email">Email</Label><Input id="msg-email" type="email" value={messageForm.email} onChange={(e) => setMessageForm({ ...messageForm, email: e.target.value })} className="mt-1.5" /></div>
            <div><Label htmlFor="msg-body">Message</Label><Textarea id="msg-body" value={messageForm.message} onChange={(e) => setMessageForm({ ...messageForm, message: e.target.value })} placeholder="I'm interested in this property..." className="mt-1.5 min-h-[100px]" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMessageDialog(false)}>Cancel</Button>
            <Button onClick={handleSendMessage} disabled={messageSubmitting}>{messageSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Send Message</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {lightbox && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm" onClick={() => setLightbox(false)}>
          <button className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"><X className="h-5 w-5" /></button>
          <button className="absolute left-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); setActiveImage((prev) => (prev === 0 ? property.images.length - 1 : prev - 1)); }}><ChevronLeft className="h-6 w-6" /></button>
          <div className="relative h-[80vh] w-[80vw]"><Image src={property.images[activeImage]?.url ?? ''} alt={property.images[activeImage]?.alt ?? property.title} fill sizes="80vw" className="object-contain" /></div>
          <button className="absolute right-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); setActiveImage((prev) => (prev === property.images.length - 1 ? 0 : prev + 1)); }}><ChevronRight className="h-6 w-6" /></button>
        </div>
      )}
      <Footer />
    </>
  );
}
