#!/usr/bin/env node
/**
 * Seed Script: Rwanda Digital Property Marketplace
 * Run: node seed.js
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Use proper UUIDs
function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

const agentIds = [uuid(), uuid(), uuid(), uuid()];
const propIds = Array.from({ length: 8 }, () => uuid());

const agents = [
  { id: agentIds[0], name: 'Claudine Mukamana', email: 'claudine@rwandaprop.rw', phone: '+250 788 123 456', agency: 'Kigali Premium Realty', bio: 'Top-producing agent specializing in luxury villas in Kigali. Over 8 years of experience.', avatar_url: 'https://i.pravatar.cc/200?img=47', rating: 4.9, reviews_count: 127, listings_count: 34, verified: true, experience_years: 8 },
  { id: agentIds[1], name: 'Eric Habimana', email: 'eric@rwandaprop.rw', phone: '+250 788 234 567', agency: 'Trust Properties Rwanda', bio: 'Residential specialist covering Gasabo and Kicukiro districts.', avatar_url: 'https://i.pravatar.cc/200?img=12', rating: 4.7, reviews_count: 89, listings_count: 28, verified: true, experience_years: 6 },
  { id: agentIds[2], name: 'Diane Uwase', email: 'diane@rwandaprop.rw', phone: '+250 788 345 678', agency: 'Prime Commercial RW', bio: 'Commercial property expert helping businesses find the perfect office and retail spaces.', avatar_url: 'https://i.pravatar.cc/200?img=45', rating: 4.8, reviews_count: 64, listings_count: 19, verified: true, experience_years: 5 },
  { id: agentIds[3], name: 'Patrick Nshuti', email: 'patrick@rwandaprop.rw', phone: '+250 788 456 789', agency: 'LandTrust Rwanda', bio: 'Land acquisition specialist covering all provinces. Expert in title verification.', avatar_url: 'https://i.pravatar.cc/200?img=33', rating: 4.6, reviews_count: 52, listings_count: 41, verified: true, experience_years: 7 },
];

const properties = [
  { id: propIds[0], title: 'Luxury Villa in Nyarutarama', slug: 'luxury-villa-nyarutarama', description: 'Stunning 4-bedroom villa in the prestigious Nyarutarama neighborhood.', price: 450000000, currency: 'RWF', status: 'for-sale', type: 'villa', district: 'Gasabo', sector: 'Nyarutarama', bedrooms: 4, bathrooms: 4, area_sqm: 800, parking: 3, furnished: true, featured: true, verified: true, views: 342, amenities: ['Swimming Pool', 'Garden', 'Security'], images: [{ id: '1', url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800', alt: 'Villa' }] },
  { id: propIds[1], title: 'Modern Apartment in Kimironko', slug: 'modern-apartment-kimironko', description: 'Brand new 2-bedroom apartment in Kimironko. Close to shopping centers.', price: 85000000, currency: 'RWF', status: 'for-sale', type: 'apartment', district: 'Gasabo', sector: 'Kimironko', bedrooms: 2, bathrooms: 2, area_sqm: 120, parking: 1, furnished: true, featured: true, verified: true, views: 189, amenities: ['Security', 'Parking'], images: [{ id: '1', url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', alt: 'Apartment' }] },
  { id: propIds[2], title: 'Commercial Office Space in CBD', slug: 'commercial-office-cbd', description: 'Prime office space in Kigali Central Business District. 150 sqm.', price: 250000000, currency: 'RWF', status: 'for-sale', type: 'office', district: 'Nyarugenge', sector: 'Kacyiru', bedrooms: 0, bathrooms: 2, area_sqm: 150, parking: 5, featured: true, verified: true, views: 98, amenities: ['Elevator', 'Security', 'Parking'], images: [{ id: '1', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800', alt: 'Office' }] },
  { id: propIds[3], title: 'Family Home in Kimironko', slug: 'family-home-kimironko', description: 'Spacious 3-bedroom family home with large compound.', price: 120000000, currency: 'RWF', status: 'for-sale', type: 'house', district: 'Gasabo', sector: 'Kimironko', bedrooms: 3, bathrooms: 2, area_sqm: 400, parking: 2, featured: true, verified: true, views: 156, amenities: ['Garden', 'Security'], images: [{ id: '1', url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800', alt: 'House' }] },
  { id: propIds[4], title: 'Penthouse in Kacyiru', slug: 'penthouse-kacyiru', description: 'Exclusive penthouse apartment with panoramic city views.', price: 350000000, currency: 'RWF', status: 'for-sale', type: 'apartment', district: 'Gasabo', sector: 'Kacyiru', bedrooms: 3, bathrooms: 3, area_sqm: 200, parking: 2, furnished: true, featured: true, verified: true, views: 267, amenities: ['Rooftop Terrace', 'Security'], images: [{ id: '1', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800', alt: 'Penthouse' }] },
  { id: propIds[5], title: 'Furnished Apartment in Nyarutarama', slug: 'furnished-apartment-nyarutarama', description: 'Fully furnished 2-bedroom apartment in prime Nyarutarama location.', price: 800000, currency: 'RWF', status: 'for-rent', type: 'apartment', district: 'Gasabo', sector: 'Nyarutarama', bedrooms: 2, bathrooms: 2, area_sqm: 100, parking: 1, furnished: true, featured: true, verified: true, views: 456, amenities: ['Furnished', 'Security'], images: [{ id: '1', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800', alt: 'Apartment' }] },
  { id: propIds[6], title: '3-Bedroom House in Kimironko', slug: '3bedroom-house-kimironko', description: 'Spacious 3-bedroom house available for rent.', price: 600000, currency: 'RWF', status: 'for-rent', type: 'house', district: 'Gasabo', sector: 'Kimironko', bedrooms: 3, bathrooms: 2, area_sqm: 350, parking: 2, featured: true, verified: true, views: 234, amenities: ['Garden', 'Security'], images: [{ id: '1', url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800', alt: 'House' }] },
  { id: propIds[7], title: 'Land for Sale in Bugesera', slug: 'land-sale-bugesera', description: '500 sqm plot of land in Bugesera new city development area.', price: 35000000, currency: 'RWF', status: 'for-sale', type: 'land', district: 'Bugesera', sector: 'Busogo', bedrooms: 0, bathrooms: 0, area_sqm: 500, parking: 0, verified: true, views: 89, amenities: [], images: [{ id: '1', url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800', alt: 'Land' }] },
];

const testimonials = [
  { id: uuid(), name: 'Sarah Johnson', role: 'Property Buyer', content: 'Found my dream home through Rwanda Prop in just two weeks! Professional and easy to use.', rating: 5, avatar_url: 'https://i.pravatar.cc/100?img=47', published: true },
  { id: uuid(), name: 'Jean-Pierre Ndayisaba', role: 'Real Estate Agent', content: 'This platform has helped me reach more clients than ever before. The verification system builds trust.', rating: 5, avatar_url: 'https://i.pravatar.cc/100?img=12', published: true },
  { id: uuid(), name: 'Emily Carter', role: 'Property Investor', content: 'Excellent platform for finding investment properties. The analytics and market data are very helpful.', rating: 4, avatar_url: 'https://i.pravatar.cc/100?img=45', published: true },
];

const faqs = [
  { id: uuid(), question: 'How do I list my property on Rwanda Prop?', answer: 'Sign up for an account, choose your role, and use the "Create Listing" feature in your dashboard.', sort_order: 1, published: true },
  { id: uuid(), question: 'How does property verification work?', answer: 'Our team reviews submitted properties for authenticity. Verified properties receive a trust badge.', sort_order: 2, published: true },
  { id: uuid(), question: 'Can I schedule property viewings through the platform?', answer: 'Yes! Schedule viewings directly from the property detail page.', sort_order: 3, published: true },
];

const blogPosts = [
  { id: uuid(), title: 'Top 10 Neighborhoods to Live in Kigali', slug: 'top-10-neighborhoods-kigali', excerpt: 'Discover the best neighborhoods in Kigali for families, professionals, and investors.', status: 'published', published_at: new Date().toISOString(), image_url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800' },
  { id: uuid(), title: 'Real Estate Investment Guide for Rwanda', slug: 'real-estate-investment-rwanda', excerpt: 'A comprehensive guide to investing in Rwandan real estate market.', status: 'published', published_at: new Date().toISOString(), image_url: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800' },
];

const developers = [
  { id: uuid(), name: 'Rwanda Development Board Properties', description: 'Leading property developer with government-backed projects across Kigali.', verified: true, projects_count: 15 },
  { id: uuid(), name: 'Kigali Hills Development', description: 'Premium hillside residential communities with stunning views.', verified: true, projects_count: 8 },
  { id: uuid(), name: 'AfriBuild Construction', description: 'Affordable housing solutions for Rwanda growing middle class.', verified: true, projects_count: 12 },
];

async function seed() {
  console.log('🌱 Seeding database...\n');

  const seedTable = async (name, data, onConflict) => {
    const { error } = await supabase.from(name).upsert(data, onConflict ? { onConflict } : {});
    console.log(error ? `  ❌ ${name}: ${error.message}` : `  ✅ ${name}: ${data.length} rows`);
  };

  await seedTable('agents', agents, 'id');
  await seedTable('properties', properties, 'id');
  await seedTable('testimonials', testimonials);
  await seedTable('faqs', faqs);
  await seedTable('blog_posts', blogPosts);
  await seedTable('developers', developers, 'id');

  console.log('\n✅ Done! Refresh http://localhost:3000');
}

seed().catch(console.error);
