'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Badge } from '@/Frontend/components/ui/badge';
import { Button } from '@/Frontend/components/ui/button';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { supabase } from '@/Backend/supabase';
import { timeAgo } from '@/Frontend/utils';
import { BookOpen, Calendar, ArrowRight, User } from 'lucide-react';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  status: string;
  published_at: string | null;
  created_at: string;
  user_id: string;
}

export function BlogListPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('status', 'published')
        .order('published_at', { ascending: false });
      setPosts((data as BlogPost[]) ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        {/* Hero */}
        <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10">
                <BookOpen className="h-5 w-5 text-accent" />
              </div>
              <div>
                <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
                  Blog & Insights
                </h1>
                <p className="mt-1 text-slate-500 dark:text-slate-400">
                  Stay informed with the latest real estate news and market insights for Rwanda.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Posts grid */}
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          {loading ? (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="shadow-soft overflow-hidden">
                  <Skeleton className="h-48 w-full" />
                  <CardContent className="p-5 space-y-3">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : posts.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`}>
                  <Card className="shadow-soft overflow-hidden hover:shadow-elevated transition-shadow group h-full">
                    <div className="relative h-48 overflow-hidden bg-slate-200 dark:bg-slate-800">
                      {post.image_url ? (
                        <Image
                          src={post.image_url}
                          alt={post.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <BookOpen className="h-12 w-12 text-slate-300 dark:text-slate-700" />
                        </div>
                      )}
                    </div>
                    <CardContent className="p-5 flex flex-col flex-1">
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {post.published_at
                            ? new Date(post.published_at).toLocaleDateString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : timeAgo(post.created_at)}
                        </span>
                      </div>
                      <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-accent transition-colors line-clamp-2">
                        {post.title}
                      </h2>
                      {post.excerpt && (
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 line-clamp-3 flex-1">
                          {post.excerpt}
                        </p>
                      )}
                      <div className="mt-4 flex items-center gap-1.5 text-sm font-medium text-accent group-hover:gap-2.5 transition-all">
                        Read more <ArrowRight className="h-4 w-4" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card className="shadow-soft">
              <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                <BookOpen className="h-14 w-14 text-slate-300 dark:text-slate-700" />
                <p className="mt-4 text-lg font-medium text-slate-900 dark:text-white">
                  No articles yet
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  We&apos;re working on great content. Check back soon!
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'Rwanda Property Blog',
          description: 'Real estate news, market insights, and property guides for Rwanda.',
          url: 'https://rwandaprop.rw/blog',
          blogPost: posts.slice(0, 10).map((post) => ({
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.excerpt,
            url: `https://rwandaprop.rw/blog/${post.slug}`,
            datePublished: post.published_at,
          })),
        }) }}
      />
      <Footer />
    </>
  );
}
