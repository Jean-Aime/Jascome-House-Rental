'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Button } from '@/Frontend/components/ui/button';
import { timeAgo } from '@/Frontend/utils';
import { Calendar, ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';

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

interface RelatedPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  image_url: string | null;
  published_at: string | null;
  created_at: string;
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function BlogDetailPage({
  post,
  relatedPosts,
}: {
  post: BlogPost;
  relatedPosts: RelatedPost[];
}) {
  // Simple markdown-like rendering: convert line breaks to paragraphs
  const renderContent = (content: string) => {
    const paragraphs = content.split(/\n\n+/).filter((p) => p.trim());
    return paragraphs.map((p, i) => {
      const trimmed = p.trim();
      // Check for headings
      if (trimmed.startsWith('## ')) {
        return (
          <h2
            key={i}
            className="font-display text-xl font-semibold text-slate-900 dark:text-white mt-8 mb-3"
          >
            {trimmed.slice(3)}
          </h2>
        );
      }
      if (trimmed.startsWith('### ')) {
        return (
          <h3
            key={i}
            className="font-display text-lg font-semibold text-slate-900 dark:text-white mt-6 mb-2"
          >
            {trimmed.slice(4)}
          </h3>
        );
      }
      // Check for bullet lists
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const items = trimmed.split('\n').filter((l) => l.trim());
        return (
          <ul key={i} className="list-disc list-inside space-y-1 my-3 text-slate-600 dark:text-slate-300">
            {items.map((item, j) => (
              <li key={j}>{item.replace(/^[-*]\s+/, '')}</li>
            ))}
          </ul>
        );
      }
      return (
        <p
          key={i}
          className="text-slate-600 dark:text-slate-300 leading-relaxed my-3"
        >
          {trimmed}
        </p>
      );
    });
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20">
        {/* Breadcrumb */}
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-6">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Link href="/" className="hover:text-accent">Home</Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-accent">Blog</Link>
            <span>/</span>
            <span className="text-slate-900 dark:text-white font-medium truncate">{post.title}</span>
          </div>
        </div>

        {/* Article header */}
        <article className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-3">
              <Calendar className="h-4 w-4" />
              <span>
                {formatDate(post.published_at) || timeAgo(post.created_at)}
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl lg:text-5xl leading-tight">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-4 text-lg text-slate-500 dark:text-slate-400 max-w-3xl">
                {post.excerpt}
              </p>
            )}
          </div>

          {/* Featured image */}
          {post.image_url && (
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl mb-8">
              <Image
                src={post.image_url}
                alt={post.title}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
                priority
              />
            </div>
          )}

          {/* Article content */}
          <div className="prose-custom max-w-none">
            {post.content ? (
              renderContent(post.content)
            ) : (
              <p className="text-slate-500 dark:text-slate-400 italic">
                No content available for this article.
              </p>
            )}
          </div>

          {/* Back to blog */}
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
            <Button variant="outline" asChild>
              <Link href="/blog">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Blog
              </Link>
            </Button>
          </div>
        </article>

        {/* Related posts */}
        {relatedPosts.length > 0 && (
          <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-8">
                Related Articles
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {relatedPosts.map((rp) => (
                  <Link key={rp.id} href={`/blog/${rp.slug}`}>
                    <Card className="shadow-soft overflow-hidden hover:shadow-elevated transition-shadow group h-full">
                      <div className="relative h-40 overflow-hidden bg-slate-200 dark:bg-slate-800">
                        {rp.image_url ? (
                          <Image
                            src={rp.image_url}
                            alt={rp.title}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <BookOpen className="h-10 w-10 text-slate-300 dark:text-slate-700" />
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <p className="text-xs text-slate-400 mb-1.5">
                          {formatDate(rp.published_at) || timeAgo(rp.created_at)}
                        </p>
                        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-accent transition-colors line-clamp-2">
                          {rp.title}
                        </h3>
                        {rp.excerpt && (
                          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
                            {rp.excerpt}
                          </p>
                        )}
                        <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent">
                          Read <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
