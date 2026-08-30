import type { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';

const BASE_URL = 'https://rwandaprop.rw';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${BASE_URL}/buy`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/rent`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/sell`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/agents`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE_URL}/developers`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE_URL}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/blog`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE_URL}/login`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/register`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
  ];

  // Dynamic pages from Supabase
  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Properties
    const { data: properties } = await supabase
      .from('properties')
      .select('slug, updated_at')
      .order('updated_at', { ascending: false })
      .limit(500);

    const propertyPages: MetadataRoute.Sitemap = (properties ?? []).map((p) => ({
      url: `${BASE_URL}/property/${p.slug}`,
      lastModified: new Date(p.updated_at ?? new Date()),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

    // Agents
    const { data: agents } = await supabase
      .from('agents')
      .select('id, updated_at')
      .order('created_at', { ascending: false })
      .limit(100);

    const agentPages: MetadataRoute.Sitemap = (agents ?? []).map((a) => ({
      url: `${BASE_URL}/agents/${a.id}`,
      lastModified: new Date(a.updated_at ?? new Date()),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }));

    // Developers
    const { data: developers } = await supabase
      .from('developers')
      .select('id')
      .order('created_at', { ascending: false })
      .limit(100);

    const developerPages: MetadataRoute.Sitemap = (developers ?? []).map((d) => ({
      url: `${BASE_URL}/developers/${d.id}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }));

    // Blog posts
    const { data: blogPosts } = await supabase
      .from('blog_posts')
      .select('slug, published_at, updated_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(200);

    const blogPages: MetadataRoute.Sitemap = (blogPosts ?? []).map((b) => ({
      url: `${BASE_URL}/blog/${b.slug}`,
      lastModified: new Date(b.updated_at ?? b.published_at ?? new Date()),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));

    return [...staticPages, ...propertyPages, ...agentPages, ...developerPages, ...blogPages];
  } catch {
    // If Supabase is unavailable, return only static pages
    return staticPages;
  }
}
