'use client';

import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Building2, Target, Eye, Heart, Users, ShieldCheck, TrendingUp, Globe } from 'lucide-react';

const values = [
  { icon: ShieldCheck, title: 'Trust & Verification', description: 'Every listing is verified. Every agent is vetted. We build trust into every transaction.' },
  { icon: Eye, title: 'Transparency', description: 'Full visibility into property data, pricing, and agent performance. No hidden fees, no surprises.' },
  { icon: Heart, title: 'User-First', description: 'We design every feature around what makes buying, selling, and renting easier for you.' },
  { icon: TrendingUp, title: 'Innovation', description: 'From map search to analytics dashboards, we bring modern tech to Rwandan real estate.' },
];

const stats = [
  { value: '1,247+', label: 'Properties Listed' },
  { value: '5,400+', label: 'Active Users' },
  { value: '86', label: 'Verified Agents' },
  { value: '30', label: 'Districts Covered' },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-20">
          <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
            <div className="max-w-3xl">
              <h1 className="font-display text-4xl font-bold text-white sm:text-5xl">
                About Rwanda Digital Property Marketplace
              </h1>
              <p className="mt-5 text-lg text-slate-300 max-w-2xl">
                We&apos;re on a mission to make property transactions in Rwanda transparent,
                trustworthy, and effortless for everyone.
              </p>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((stat) => (
                <Card key={stat.label} className="shadow-soft text-center">
                  <CardContent className="p-6">
                    <p className="text-3xl font-bold text-accent">{stat.value}</p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-white dark:bg-slate-900">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
                Our Story
              </h2>
              <p className="mt-6 text-slate-600 dark:text-slate-300 leading-relaxed">
                Rwanda&apos;s real estate market is growing fast, but finding trustworthy information
                about properties has always been a challenge. Buyers struggle with unverified listings,
                sellers lack visibility, and agents need better tools.
              </p>
              <p className="mt-4 text-slate-600 dark:text-slate-300 leading-relaxed">
                We built the Rwanda Digital Property Marketplace to solve these problems. Our platform
                connects property owners, buyers, tenants, agents, and developers in a trusted digital
                ecosystem where every listing is verified, every agent is vetted, and every transaction
                is transparent.
              </p>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
                Our Values
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((value) => {
                const Icon = value.icon;
                return (
                  <Card key={value.title} className="shadow-soft hover:shadow-elevated transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                        <Icon className="h-6 w-6 text-accent" />
                      </div>
                      <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
                        {value.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        {value.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
