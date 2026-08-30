'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { PropertyCard } from '@/Frontend/components/site/property-card';
import { Button } from '@/Frontend/components/ui/button';
import { Badge } from '@/Frontend/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Separator } from '@/Frontend/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/Frontend/components/ui/avatar';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Textarea } from '@/Frontend/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/Frontend/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Frontend/components/ui/tabs';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchAgentById, fetchAgentProperties, createConversation, fetchAgentReviews, submitAgentReview, fetchAgentById as fetchAgentFallback } from '@/Backend/queries';
import { getAgentById, agents as fallbackAgents, properties as fallbackProperties } from '@/Backend/data';
import { formatPrice } from '@/Frontend/utils';
import type { Property, Agent } from '@/Frontend/types';
import {
  Star, CheckCircle2, Phone, Mail, MapPin, Calendar, Award, Home,
  Building2, Shield, MessageSquare, Globe, Clock, ChevronLeft,
  BedDouble, Bath, Maximize, ExternalLink, Send, Loader2,
} from 'lucide-react';

type ReviewRow = {
  id: string;
  rating: number;
  title: string | null;
  content: string;
  helpful_count: number;
  created_at: string;
  user_id: string;
  profiles: { full_name: string | null; avatar_url: string | null }[] | null;
};

export default function AgentProfilePage({ params }: { params: { id: string } }) {
  const { id } = params;
  const { user } = useAuth();
  const { toast } = useToast();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [contactDialog, setContactDialog] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [reviewDialog, setReviewDialog] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', content: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      let ag = await fetchAgentById(id);
      if (!ag) ag = getAgentById(id) ?? null;
      setAgent(ag);
      if (ag) {
        let props = await fetchAgentProperties(ag.id);
        if (props.length === 0) {
          props = fallbackProperties.filter((p) => p.agentId === ag!.id);
        }
        setProperties(props);
        const dbReviews = await fetchAgentReviews(ag.id);
        setReviews(dbReviews as ReviewRow[]);
      }
      setLoading(false);
    })();
  }, [id]);

  const handleContact = async () => {
    if (!user) {
      toast({ title: 'Sign in required', description: 'Please sign in to contact this agent.', variant: 'destructive' });
      setContactDialog(false);
      return;
    }
    if (!contactForm.message.trim() || !agent) {
      toast({ title: 'Message required', description: 'Please enter a message.', variant: 'destructive' });
      return;
    }
    setContactSubmitting(true);
    const { error } = await createConversation({
      userId: user.id,
      recipientId: agent.id,
      subject: `Inquiry to ${agent.name}`,
      initialMessage: contactForm.message,
    });
    setContactSubmitting(false);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Message sent', description: `Your message has been sent to ${agent.name}.` });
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
            <p className="mt-4 text-sm text-slate-500">Loading agent profile...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!agent) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-center">
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Agent Not Found</h1>
            <p className="mt-4 text-slate-500 dark:text-slate-400">The agent you&apos;re looking for doesn&apos;t exist or has been removed.</p>
            <Button asChild className="mt-6"><Link href="/agents">Browse Agents</Link></Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : (agent.rating || 0);
  const totalReviews = reviews.length || agent.reviewCount || 0;

  const handleSubmitReview = async () => {
    if (!user) {
      toast({ title: 'Sign in required', description: 'Please sign in to leave a review.', variant: 'destructive' });
      setReviewDialog(false);
      return;
    }
    if (!reviewForm.content.trim()) {
      toast({ title: 'Review required', description: 'Please write your review.', variant: 'destructive' });
      return;
    }
    setReviewSubmitting(true);
    const { error } = await submitAgentReview({
      agentId: agent.id,
      userId: user.id,
      rating: reviewForm.rating,
      title: reviewForm.title || undefined,
      content: reviewForm.content,
    });
    setReviewSubmitting(false);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Review submitted', description: 'Your review has been submitted and will appear after approval.' });
      setReviewDialog(false);
      setReviewForm({ rating: 5, title: '', content: '' });
      // Refresh reviews
      const updated = await fetchAgentReviews(agent.id);
      setReviews(updated as ReviewRow[]);
    }
  };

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
              <Link href="/agents" className="hover:text-white transition-colors">Agents</Link>
              <span>/</span>
              <span className="text-white">{agent.name}</span>
            </div>

            <div className="flex flex-col md:flex-row items-start gap-8">
              <div className="relative shrink-0">
                <div className="h-32 w-32 md:h-40 md:w-40 overflow-hidden rounded-2xl ring-4 ring-white/20">
                  <Image src={agent.avatar} alt={agent.name} width={160} height={160} className="h-full w-full object-cover" />
                </div>
                {agent.verified && (
                  <div className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-blue-500 border-3 border-slate-900">
                    <CheckCircle2 className="h-5 w-5 text-white" />
                  </div>
                )}
              </div>

              <div className="flex-1 text-white">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="font-display text-3xl font-bold sm:text-4xl">{agent.name}</h1>
                  {agent.verified && <Badge className="bg-blue-500 gap-1"><CheckCircle2 className="h-3 w-3" />Verified Agent</Badge>}
                </div>
                <p className="text-lg text-slate-300">{agent.agency}</p>

                <div className="mt-4 flex flex-wrap items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-4 w-4 ${i < Math.round(avgRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`} />
                      ))}
                    </div>
                    <span className="text-sm font-semibold">{avgRating.toFixed(1)}</span>
                    <span className="text-sm text-slate-400">({totalReviews} reviews)</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Award className="h-4 w-4 text-emerald-400" />
                    <span>{agent.listingsCount} active listings</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span>Joined {new Date(agent.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                  </div>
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
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">About {agent.name}</h2>
                  <p className="mt-4 text-slate-600 dark:text-slate-300 leading-relaxed">{agent.bio || 'No bio provided.'}</p>

                  <div className="mt-6">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wide mb-3">Specializations</h3>
                    <div className="flex flex-wrap gap-2">
                      {agent.specialization.map((spec) => (
                        <Badge key={spec} variant="secondary" className="text-sm font-normal">{spec}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Stats Cards */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Active Listings', value: agent.listingsCount, icon: Home, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
                  { label: 'Total Reviews', value: totalReviews, icon: Star, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
                  { label: 'Years Experience', value: Math.max(1, new Date().getFullYear() - new Date(agent.joinedAt).getFullYear()), icon: Award, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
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

              {/* Reviews */}
              <Card className="shadow-soft">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="font-display text-lg">Reviews ({reviews.length})</CardTitle>
                  <Button size="sm" onClick={() => setReviewDialog(true)}>
                    <Star className="mr-1.5 h-3.5 w-3.5" />Write a Review
                  </Button>
                </CardHeader>
                <CardContent className="space-y-5">
                  {reviews.length === 0 ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">No reviews yet. Be the first to review this agent!</p>
                  ) : (
                    reviews.map((review) => (
                      <div key={review.id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 pb-5 last:pb-0">
                        <div className="flex items-start gap-3">
                          <Avatar className="h-10 w-10 shrink-0">
                            <AvatarImage src={review.profiles?.[0]?.avatar_url ?? ''} alt={review.profiles?.[0]?.full_name ?? 'User'} />
                            <AvatarFallback>{(review.profiles?.[0]?.full_name ?? 'U')[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">{review.profiles?.[0]?.full_name ?? 'Anonymous'}</p>
                                <div className="flex items-center gap-1 mt-0.5">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star key={i} className={`h-3 w-3 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                                  ))}
                                </div>
                              </div>
                              <span className="text-xs text-slate-400">{new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                            </div>
                            {review.title && <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{review.title}</p>}
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{review.content}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Properties */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                    Properties by {agent.name.split(' ')[0]}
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
                      <Home className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto" />
                      <p className="mt-4 text-sm text-slate-500">No active listings at the moment.</p>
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
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">Contact {agent.name.split(' ')[0]}</h3>

                  <div className="space-y-3 mb-6">
                    {agent.phone && (
                      <a href={`tel:${agent.phone}`} className="flex items-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-500/10">
                          <Phone className="h-5 w-5 text-emerald-500" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Phone</p>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">{agent.phone}</p>
                        </div>
                      </a>
                    )}
                    {agent.email && (
                      <a href={`mailto:${agent.email}`} className="flex items-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/10">
                          <Mail className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">{agent.email}</p>
                        </div>
                      </a>
                    )}
                  </div>

                  <Button className="w-full" size="lg" onClick={() => setContactDialog(true)}>
                    <MessageSquare className="mr-2 h-4 w-4" />Send Message
                  </Button>
                  <Button variant="outline" className="w-full mt-2" size="lg" asChild>
                    <Link href={`/buy?agent=${agent.id}`}>
                      <Home className="mr-2 h-4 w-4" />View All Listings
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              {/* Quick Info */}
              <Card className="shadow-soft">
                <CardContent className="p-6 space-y-4">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">Quick Info</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Agency</span>
                      <span className="font-medium text-slate-900 dark:text-white">{agent.agency}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Rating</span>
                      <div className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-medium text-slate-900 dark:text-white">{avgRating.toFixed(1)}</span>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Listings</span>
                      <span className="font-medium text-slate-900 dark:text-white">{agent.listingsCount}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Since</span>
                      <span className="font-medium text-slate-900 dark:text-white">
                        {new Date(agent.joinedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Status</span>
                      {agent.verified ? (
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
            <DialogTitle>Contact {agent.name}</DialogTitle>
            <DialogDescription>Send a message directly to this agent. They typically respond within 24 hours.</DialogDescription>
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
              <Textarea id="contact-message" value={contactForm.message} onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} placeholder={`Hi ${agent.name.split(' ')[0]}, I'm interested in...`} className="mt-1.5 min-h-[120px]" />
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

      {/* Review Dialog */}
      <Dialog open={reviewDialog} onOpenChange={setReviewDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Review {agent.name}</DialogTitle>
            <DialogDescription>Share your experience working with this agent.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Rating *</Label>
              <div className="flex items-center gap-1 mt-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button key={i} type="button" onClick={() => setReviewForm({ ...reviewForm, rating: i + 1 })}>
                    <Star className={`h-6 w-6 cursor-pointer transition-colors ${i < reviewForm.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600 hover:text-amber-300'}`} />
                  </button>
                ))}
                <span className="ml-2 text-sm text-slate-500">{reviewForm.rating}/5</span>
              </div>
            </div>
            <div>
              <Label htmlFor="review-title">Title (optional)</Label>
              <Input id="review-title" value={reviewForm.title} onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })} placeholder="Summarize your experience" className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="review-content">Review *</Label>
              <Textarea id="review-content" value={reviewForm.content} onChange={(e) => setReviewForm({ ...reviewForm, content: e.target.value })} placeholder="Tell others about your experience..." className="mt-1.5 min-h-[120px]" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialog(false)}>Cancel</Button>
            <Button onClick={handleSubmitReview} disabled={reviewSubmitting || !reviewForm.content.trim()}>
              {reviewSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Star className="mr-2 h-4 w-4" />}
              Submit Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </>
  );
}
