'use client';

import { useState, useEffect } from 'react';
import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Button } from '@/Frontend/components/ui/button';
import { Badge } from '@/Frontend/components/ui/badge';
import { fetchDevelopersPaginated } from '@/Backend/queries';
import { Pagination } from '@/Frontend/components/ui/pagination';
import { developers as fallbackDevelopers } from '@/Backend/data';
import type { Developer } from '@/Frontend/types';
import Link from 'next/link';
import { Building2, CheckCircle2, ExternalLink } from 'lucide-react';

export default function DevelopersPage() {
  const [developers, setDevelopers] = useState<Developer[]>(fallbackDevelopers);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const PAGE_SIZE = 12;

  useEffect(() => {
    fetchDevelopersPaginated({ page, pageSize: PAGE_SIZE }).then(({ developers: data, totalPages: tp }) => {
      if (data.length > 0) {
        setDevelopers(data);
        setTotalPages(tp);
      } else {
        setDevelopers(fallbackDevelopers);
        setTotalPages(1);
      }
    });
  }, [page]);
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Featured Developers</h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">Partner with Rwanda&apos;s leading property developers</p>
          </div>
        </div>
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {developers.map((dev) => (
              <Link key={dev.id} href={`/developers/${dev.id}`} className="group block">
                <Card className="shadow-soft hover:shadow-elevated transition-all duration-300 hover:-translate-y-1 overflow-hidden h-full">
                  <div className="h-32 bg-gradient-to-br from-slate-800 to-slate-600 relative"><div className="absolute inset-0 flex items-center justify-center"><Building2 className="h-12 w-12 text-white/20" /></div></div>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800"><Building2 className="h-6 w-6 text-slate-600 dark:text-slate-300" /></div>{dev.verified && <Badge className="bg-blue-500 gap-1"><CheckCircle2 className="h-3 w-3" />Verified</Badge>}</div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-accent transition-colors">{dev.name}</h3>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{dev.description}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
                      <span className="text-sm text-slate-500 dark:text-slate-400"><span className="font-semibold text-slate-900 dark:text-white">{dev.projectsCount}</span> projects</span>
                      <Button size="sm" variant="outline"><ExternalLink className="mr-1.5 h-3.5 w-3.5" />View Profile</Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          {totalPages > 1 && (
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} className="mt-10" />
          )}
        </div>
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Real Estate Developers in Rwanda',
          description: 'Find verified property developers and construction companies in Rwanda.',
          numberOfItems: developers.length,
          itemListElement: developers.slice(0, 10).map((dev, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'Organization',
              name: dev.name,
              description: dev.description,
              url: dev.website || `https://rwandaprop.rw/developers/${dev.id}`,
            },
          })),
        }) }}
      />
      <Footer />
    </>
  );
}
