'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { PropertyCard } from '@/Frontend/components/site/property-card';
import { Button } from '@/Frontend/components/ui/button';
import { Badge } from '@/Frontend/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Separator } from '@/Frontend/components/ui/separator';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Textarea } from '@/Frontend/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/Frontend/components/ui/dialog';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useToast } from '@/Frontend/hooks/use-toast';
import {
  fetchDeveloperById,
  fetchDeveloperProperties,
  createConversation,
} from '@/Backend/queries';
import { properties as fallbackProperties, developers as fallbackDevelopers } from '@/Backend/data';
import { formatPrice } from '@/Frontend/utils';
import type { Property, Developer } from '@/Frontend/types';
import {
  CheckCircle2, Building2, Globe, Mail, Phone, MapPin,
  Home, ExternalLink, MessageSquare, Loader2, Send,
  Calendar, Star, TrendingUp,
} from 'lucide-react';

export default function DeveloperProfilePage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { user } = useAuth();
  const { toast } = useToast();
  const [developer, setDeveloper] = useState<Developer | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [contactDialog, setContactDialog] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [contactSubmitting, setContactSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      let dev = await fetchDeveloperById(id);
      if (!dev) dev = fallbackDevelopers.find((d) => d.id === id) ?? null;
      setDeveloper(dev);
      if (dev) {
        let props = await fetchDeveloperProperties(dev.id);
        if (props.length === 0) {
          // Fallback: for demo, show properties from agents linked to this developer
          props = fallbackProperties.filter((p) => p.agentId && p.type === 'villa' || p.type === 'apartment').slice(0, 6);
        }
        setProperties(props);
      }
      setLoading(false);
    })();
  }, [id]);

  const handleContact = async () => {
    if (!user) {
      toast({ title: 'Sign in required', description: 'Please sign in to contact this developer.', variant: 'destructive' });
      setContactDialog(false);
      return;
    }
    if (!contactForm.message.trim() || !developer) {
      toast({ title: 'Message required', description: 'Please enter a message.', variant: 'destructive' });
      return;
    }
    setContactSubmitting(true);
    const { error } = await createConversation({
      userId: user.id,
      recipientId: developer.id,
      subject: `Inquiry to ${developer.name}`,
      initialMessage: contactForm.message,
    });
    setContactSubmitting(false);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Message sent', description: `Your message has been sent to ${developer.name}.` });
      setContactDialog(false);
      setContactForm({ name: '', email: '', phone: '', message: '' });
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-center">
            <Loader2 className="h-8 w-8 text-slate-400 animate-spin mx-auto" />
            <p className="mt-4 text-sm text-slate-500">Loading developer profile...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!developer) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-center">
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Developer Not Found</h1>
            <p className="mt-4 text-slate-500 dark:text-slate-400">The developer you&apos;re looking for doesn&apos;t exist or has been removed.</p>
            <Button asChild className="mt-6"><Link href="/developers">Browse Developers</Link></Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const forSale = properties.filter((p) => p.status === 'for-sale');
  const forRent = properties.filter((p) => p.status === 'for-rent');
  const totalValue = properties.reduce((sum, p) => sum + p.price, 0);
  const totalViews = properties.reduce((sum, p) => sum + p.views, 0);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        {/* Hero Banner */}
        <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop')] bg-cover bg-center opacity-20" />
          <div className="relative container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-6">
              <Link href="/" className="hover:text-white transition-colors">Home</Link>
              <span>/</span>
              <Link href="/developers" className="hover:text-white transition-colors">Developers</Link>
              <span>/</span>
              <span className="text-white">{developer.name}</span>
            </div>

            <div className="flex flex-col md:flex-row items-start gap-8">
              <div className="relative shrink-0">
                <div className="h-32 w-32 md:h-40 md:w-40 overflow-hidden rounded-2xl ring-4 ring-white/20 bg-gradient-to-br from-slate-700 to-slate-500 flex items-center justify-center">
                  {developer.logo ? (
                    <img src={developer.logo} alt={developer.name} className="h-full w-full object-cover" />
                  ) : (
                    <Building2 className="h-16 w-16 text-white/40" />
                  )}
                </div>
                {developer.verified && (
                  <div className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-blue-500 border-3 border-slate-900">
                    <CheckCircle2 className="h-5 w-5 text-white" />
                  </div>
                )}
              </div>

              <div className="flex-1 text-white">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="font-display text-3xl font-bold sm:text-4xl">{developer.name}</h1>
                  {developer.verified && <Badge className="bg-blue-500 gap-1"><CheckCircle2 className="h-3 w-3" />Verified Developer</Badge>}
                </div>
                <p className="text-lg text-slate-300 max-w-2xl">{developer.description}</p>

                <div className="mt-4 flex flex-wrap items-center gap-6">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Building2 className="h-4 w-4 text-emerald-400" />
                    <span>{developer.projectsCount} projects</span>
                  </div>
                  {developer.website && (
                    <a href={developer.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors">
                      <Globe className="h-4 w-4" />
                      <span>{developer.website.replace(/https?:\/\//, '')}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Content */}
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* About */}
              <Card className="shadow-soft">
                <CardContent className="p-6">
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">About {developer.name}</h2>
                  <p className="mt-4 text-slate-600 dark:text-slate-300 leading-relaxed">{developer.description || 'No description provided.'}</p>
                </CardContent>
              </Card>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: 'Projects', value: developer.projectsCount, icon: Building2, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
                  { label: 'Listings', value: properties.length, icon: Home, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
                  { label: 'Total Views', value: totalViews.toLocaleString(), icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
                  { label: 'For Sale', value: forSale.length, icon: Home, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-500/10' },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <Card key={stat.label} className="shadow-soft text-center">
                      <CardContent className="p-5">
                        <div className={`mx-auto flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}>
                          <Icon className={`h-5 w-5 ${stat.color}`} />
                        </div>
                        <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {/* Projects / Listings */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                    Properties by {developer.name}
                  </h2>
                  <span className="text-sm text-slate-500">{properties.length} listings</span>
                </div>
                {properties.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {properties.map((property) => (
                      <PropertyCard key={property.id} property={property} />
                    ))}
                  </div>
                ) : (
                  <Card className="shadow-soft">
                    <CardContent className="p-12 text-center">
                      <Building2 className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto" />
                      <p className="mt-4 text-sm text-slate-500">No active property listings yet.</p>
                      <p className="mt-1 text-xs text-slate-400">Check back soon for new developments.</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Contact Card */}
              <Card className="shadow-soft sticky top-24">
                <CardContent className="p-6">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">Contact {developer.name.split(' ')[0]}</h3>

                  <div className="space-y-3 mb-6">
                    {developer.website && (
                      <a href={developer.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/10">
                          <Globe className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Website</p>
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{developer.website.replace(/https?:\/\//, '')}</p>
                        </div>
                      </a>
                    )}
                  </div>

                  <Button className="w-full" size="lg" onClick={() => setContactDialog(true)}>
                    <MessageSquare className="mr-2 h-4 w-4" />Send Message
                  </Button>
                </CardContent>
              </Card>

              {/* Quick Info */}
              <Card className="shadow-soft">
                <CardContent className="p-6 space-y-4">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">Quick Info</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Total Projects</span>
                      <span className="font-medium text-slate-900 dark:text-white">{developer.projectsCount}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Active Listings</span>
                      <span className="font-medium text-slate-900 dark:text-white">{properties.length}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">For Sale</span>
                      <span className="font-medium text-slate-900 dark:text-white">{forSale.length}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">For Rent</span>
                      <span className="font-medium text-slate-900 dark:text-white">{forRent.length}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Status</span>
                      {developer.verified ? (
                        <Badge className="bg-blue-500 gap-1"><CheckCircle2 className="h-3 w-3" />Verified</Badge>
                      ) : (
                        <Badge variant="secondary">Unverified</Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Contact Dialog */}
      <Dialog open={contactDialog} onOpenChange={setContactDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Contact {developer.name}</DialogTitle>
            <DialogDescription>Send a message directly to this developer. They typically respond within 24 hours.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="contact-name">Your Name</Label>
              <Input id="contact-name" value={contactForm.name} onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} placeholder="Full name" className="mt-1.5" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="contact-email">Email</Label>
                <Input id="contact-email" type="email" value={contactForm.email} onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })} placeholder="you@email.com" className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="contact-phone">Phone</Label>
                <Input id="contact-phone" value={contactForm.phone} onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })} placeholder="+250 7XX XXX XXX" className="mt-1.5" />
              </div>
            </div>
            <div>
              <Label htmlFor="contact-message">Message *</Label>
              <Textarea id="contact-message" value={contactForm.message} onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} placeholder={`Hi ${developer.name}, I'm interested in your developments...`} className="mt-1.5 min-h-[120px]" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setContactDialog(false)}>Cancel</Button>
            <Button onClick={handleContact} disabled={contactSubmitting || !contactForm.message.trim()}>
              {contactSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Send Message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </>
  );
}
