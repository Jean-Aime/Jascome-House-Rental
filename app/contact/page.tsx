'use client';

import { useState } from 'react';
import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { Button } from '@/Frontend/components/ui/button';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Textarea } from '@/Frontend/components/ui/textarea';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { useToast } from '@/Frontend/hooks/use-toast';
import { createContactMessage } from '@/Backend/queries';
import { MapPin, Phone, Mail, Clock, CheckCircle2, Loader2 } from 'lucide-react';

export default function ContactPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast({ title: 'Missing fields', description: 'Please fill in your name, email, and message.', variant: 'destructive' });
      return;
    }
    setLoading(true);
    const { error } = await createContactMessage(form);
    setLoading(false);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      setSubmitted(true);
      toast({ title: 'Message sent!', description: 'Thank you for reaching out. We\'ll respond within 24 hours.' });
    }
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">Get in Touch</h1>
            <p className="mt-3 text-slate-500 dark:text-slate-400 max-w-2xl">Have a question, suggestion, or need help? Our team is here for you. Reach out and we&apos;ll respond within 24 hours.</p>
          </div>
        </section>
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-1 space-y-4">
              {[{ icon: MapPin, title: 'Visit Us', lines: ['KG 9 Ave, Nyarutarama', 'Kigali, Rwanda'] }, { icon: Phone, title: 'Call Us', lines: ['+250 788 100 200', 'Mon-Fri 8am-6pm'] }, { icon: Mail, title: 'Email Us', lines: ['hello@rwandaprop.rw', 'support@rwandaprop.rw'] }, { icon: Clock, title: 'Office Hours', lines: ['Mon-Fri: 8:00 - 18:00', 'Sat: 9:00 - 14:00'] }].map((item) => { const Icon = item.icon; return (
                <Card key={item.title} className="shadow-soft">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 shrink-0"><Icon className="h-5 w-5 text-accent" /></div><div><h3 className="font-semibold text-slate-900 dark:text-white">{item.title}</h3>{item.lines.map((line) => <p key={line} className="text-sm text-slate-500 dark:text-slate-400">{line}</p>)}</div></div>
                  </CardContent>
                </Card>
              ); })}
            </div>
            <div className="lg:col-span-2">
              <Card className="shadow-soft">
                <CardContent className="p-6 lg:p-8">
                  {submitted ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/10">
                        <CheckCircle2 className="h-7 w-7 text-emerald-500" />
                      </div>
                      <h2 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-white">Message Sent!</h2>
                      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 max-w-sm">Thank you for reaching out. Our team will review your message and respond within 24 hours.</p>
                      <Button className="mt-6" variant="outline" onClick={() => { setSubmitted(false); setForm({ name: '', email: '', subject: '', message: '' }); }}>Send Another Message</Button>
                    </div>
                  ) : (
                    <>
                      <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Send Us a Message</h2>
                      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><div><Label htmlFor="name">Full Name</Label><Input id="name" placeholder="Your name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5" /></div><div><Label htmlFor="email">Email</Label><Input id="email" type="email" placeholder="you@example.com" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5" /></div></div>
                        <div><Label htmlFor="subject">Subject</Label><Input id="subject" placeholder="How can we help?" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="mt-1.5" /></div>
                        <div><Label htmlFor="message">Message</Label><Textarea id="message" placeholder="Tell us more..." required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1.5 min-h-[160px]" /></div>
                        <Button type="submit" size="lg" className="w-full" disabled={loading}>{loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</> : 'Send Message'}</Button>
                      </form>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
