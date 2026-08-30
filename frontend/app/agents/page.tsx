'use client';

import { useState, useMemo, useEffect } from 'react';
import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { Button } from '@/Frontend/components/ui/button';
import { Badge } from '@/Frontend/components/ui/badge';
import { Input } from '@/Frontend/components/ui/input';
import { fetchAgentsPaginated } from '@/Backend/queries';
import { Pagination } from '@/Frontend/components/ui/pagination';
import { agents as fallbackAgents } from '@/Backend/data';
import type { Agent } from '@/Frontend/types';
import Link from 'next/link';
import { Search, Star, CheckCircle2, Phone, Mail, Award } from 'lucide-react';

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>(fallbackAgents);
  const [query, setQuery] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const PAGE_SIZE = 12;

  useEffect(() => {
    setPage(1);
  }, [query]);

  useEffect(() => {
    fetchAgentsPaginated({ search: query || undefined, page, pageSize: PAGE_SIZE }).then(({ agents: data, totalPages: tp, total: t }) => {
      if (data.length > 0) {
        setAgents(data);
        setTotalPages(tp);
        setTotal(t);
      } else {
        setAgents(fallbackAgents);
        setTotalPages(1);
        setTotal(fallbackAgents.length);
      }
    });
  }, [page, query]);

  const filtered = useMemo(() => {
    let result = [...agents];
    if (verifiedOnly) result = result.filter((a) => a.verified);
    return result;
  }, [agents, verifiedOnly]);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Find a Real Estate Agent</h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">Connect with {agents.length} verified agents across Rwanda</p>
          </div>
        </div>
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <div className="relative flex-1 min-w-[240px]"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><Input placeholder="Search agents by name, agency, or specialization..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" /></div>
            <Button variant={verifiedOnly ? 'default' : 'outline'} onClick={() => setVerifiedOnly(!verifiedOnly)}><CheckCircle2 className="mr-2 h-4 w-4" />Verified Only</Button>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((agent) => (
              <Link key={agent.id} href={`/agents/${agent.id}`} className="group flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft transition-all duration-500 hover:shadow-elevated hover:-translate-y-1 overflow-hidden">
                <div className="relative h-24 bg-gradient-to-br from-slate-800 to-slate-600">
                  <div className="absolute -bottom-10 left-6"><img src={agent.avatar} alt={agent.name} className="h-20 w-20 rounded-full border-4 border-white dark:border-slate-900 object-cover" />{agent.verified && <div className="absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 border-2 border-white dark:border-slate-900"><CheckCircle2 className="h-3.5 w-3.5 text-white" /></div>}</div>
                </div>
                <div className="flex flex-1 flex-col p-6 pt-12">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-accent transition-colors">{agent.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{agent.agency}</p>
                  <div className="mt-3 flex items-center gap-4">
                    <div className="flex items-center gap-1"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /><span className="text-sm font-semibold text-slate-900 dark:text-white">{agent.rating}</span><span className="text-xs text-slate-400">({agent.reviewCount})</span></div>
                    <div className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400"><Award className="h-4 w-4" />{agent.listingsCount} listings</div>
                  </div>
                  <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{agent.bio}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">{agent.specialization.map((spec) => <Badge key={spec} variant="secondary" className="text-xs font-normal">{spec}</Badge>)}</div>
                  <div className="mt-5 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <Button size="sm" className="flex-1" asChild><span><Phone className="mr-1.5 h-3.5 w-3.5" />View Profile</span></Button>
                    <Button size="sm" variant="outline"><Mail className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center"><div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"><Search className="h-10 w-10 text-slate-400" /></div><h3 className="mt-6 font-display text-lg font-semibold text-slate-900 dark:text-white">No agents found</h3></div>
          )}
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
          name: 'Real Estate Agents in Rwanda',
          description: 'Find verified real estate agents in Kigali and across Rwanda.',
          numberOfItems: filtered.length,
          itemListElement: filtered.slice(0, 10).map((agent, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'RealEstateAgent',
              name: agent.name,
              description: agent.bio,
              url: `https://rwandaprop.rw/agents/${agent.id}`,
            },
          })),
        }) }}
      />
      <Footer />
    </>
  );
}
