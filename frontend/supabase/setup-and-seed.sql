-- =====================================================
-- SETUP + SEED: Rwanda Digital Property Marketplace
-- Run this ONE TIME in Supabase SQL Editor
-- It creates tables, adjusts constraints, and inserts data
-- =====================================================

-- =============================================
-- STEP 1: CREATE TABLES (IF NOT EXISTS)
-- =============================================

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid(),
  full_name text NOT NULL DEFAULT '',
  email text,
  phone text,
  role text NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer', 'agent', 'developer', 'admin')),
  avatar_url text,
  bio text,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text,
  phone text,
  agency text,
  bio text,
  avatar_url text,
  specialties text[] DEFAULT '{}',
  rating numeric(2, 1) DEFAULT 0,
  reviews_count integer DEFAULT 0,
  listings_count integer DEFAULT 0,
  verified boolean NOT NULL DEFAULT false,
  experience_years integer DEFAULT 0,
  languages text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS developers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text,
  phone text,
  website text,
  description text,
  logo_url text,
  established integer,
  projects_count integer DEFAULT 0,
  verified boolean NOT NULL DEFAULT false,
  specialties text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  slug text NOT NULL,
  description text,
  type text NOT NULL CHECK (type IN ('apartment', 'house', 'villa', 'land', 'commercial', 'office')),
  status text NOT NULL DEFAULT 'for-sale' CHECK (status IN ('for-sale', 'for-rent', 'sold', 'rented')),
  price numeric NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'RWF',
  district text,
  sector text,
  cell text,
  street text,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  bedrooms integer DEFAULT 0,
  bathrooms integer DEFAULT 0,
  area_sqm numeric DEFAULT 0,
  plot_size_sqm numeric DEFAULT 0,
  year_built integer,
  furnished boolean DEFAULT false,
  parking integer DEFAULT 0,
  amenities text[] DEFAULT '{}',
  features text[] DEFAULT '{}',
  images jsonb DEFAULT '[]',
  video_url text,
  virtual_tour_url text,
  verified boolean NOT NULL DEFAULT false,
  featured boolean NOT NULL DEFAULT false,
  views integer NOT NULL DEFAULT 0,
  agent_id uuid REFERENCES agents(id) ON DELETE SET NULL,
  developer_id uuid REFERENCES developers(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, property_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  recipient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  subject text,
  last_message text,
  last_message_at timestamptz DEFAULT now(),
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS message_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  body text NOT NULL,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  agent_id uuid REFERENCES agents(id) ON DELETE SET NULL,
  date date NOT NULL,
  time text NOT NULL,
  notes text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  read boolean NOT NULL DEFAULT false,
  link text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('id_card', 'title_deed', 'property_photo', 'agency_license', 'other')),
  url text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  slug text NOT NULL,
  excerpt text,
  content text,
  image_url text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text,
  content text NOT NULL,
  rating integer NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  avatar_url text,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  sort_order integer DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  category text NOT NULL DEFAULT 'general',
  description text,
  updated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied', 'archived')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id uuid NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS property_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'enterprise')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired', 'past_due')),
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =============================================
-- STEP 2: ENABLE RLS
-- =============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE developers ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Public read policies
DROP POLICY IF EXISTS "select_agents" ON agents;
CREATE POLICY "select_agents" ON agents FOR SELECT USING (true);
DROP POLICY IF EXISTS "select_developers" ON developers;
CREATE POLICY "select_developers" ON developers FOR SELECT USING (true);
DROP POLICY IF EXISTS "select_properties" ON properties;
CREATE POLICY "select_properties" ON properties FOR SELECT USING (true);
DROP POLICY IF EXISTS "select_testimonials" ON testimonials;
CREATE POLICY "select_testimonials" ON testimonials FOR SELECT USING (true);
DROP POLICY IF EXISTS "select_faqs" ON faqs;
CREATE POLICY "select_faqs" ON faqs FOR SELECT USING (true);
DROP POLICY IF EXISTS "public_read_settings" ON site_settings;
CREATE POLICY "public_read_settings" ON site_settings FOR SELECT USING (true);

-- Allow service role to insert (bypass RLS for seeding via SQL Editor)
DROP POLICY IF EXISTS "service_insert_agents" ON agents;
CREATE POLICY "service_insert_agents" ON agents FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "service_insert_developers" ON developers;
CREATE POLICY "service_insert_developers" ON developers FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "service_insert_properties" ON properties;
CREATE POLICY "service_insert_properties" ON properties FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "service_insert_testimonials" ON testimonials;
CREATE POLICY "service_insert_testimonials" ON testimonials FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "service_insert_faqs" ON faqs;
CREATE POLICY "service_insert_faqs" ON faqs FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "service_insert_settings" ON site_settings;
CREATE POLICY "service_insert_settings" ON site_settings FOR INSERT WITH CHECK (true);

-- Authenticated user policies
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE USING (auth.uid() = id);
DROP POLICY IF EXISTS "select_profiles" ON profiles;
CREATE POLICY "select_profiles" ON profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "insert_own_favorites" ON favorites;
CREATE POLICY "insert_own_favorites" ON favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "select_own_favorites" ON favorites;
CREATE POLICY "select_own_favorites" ON favorites FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_favorites" ON favorites;
CREATE POLICY "delete_own_favorites" ON favorites FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_notifications" ON notifications;
CREATE POLICY "select_own_notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_notifications" ON notifications;
CREATE POLICY "insert_own_notifications" ON notifications FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_notifications" ON notifications;
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_documents" ON documents;
CREATE POLICY "select_own_documents" ON documents FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_documents" ON documents;
CREATE POLICY "insert_own_documents" ON documents FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_appointments" ON appointments;
CREATE POLICY "select_own_appointments" ON appointments FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_appointments" ON appointments;
CREATE POLICY "insert_own_appointments" ON appointments FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_appointments" ON appointments;
CREATE POLICY "update_own_appointments" ON appointments FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_messages" ON messages;
CREATE POLICY "select_own_messages" ON messages FOR SELECT USING (auth.uid() = user_id OR auth.uid() = recipient_id);
DROP POLICY IF EXISTS "insert_own_messages" ON messages;
CREATE POLICY "insert_own_messages" ON messages FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_messages" ON messages;
CREATE POLICY "update_own_messages" ON messages FOR UPDATE USING (auth.uid() = user_id OR auth.uid() = recipient_id);

DROP POLICY IF EXISTS "select_own_message_replies" ON message_replies;
CREATE POLICY "select_own_message_replies" ON message_replies FOR SELECT USING (true);
DROP POLICY IF EXISTS "insert_own_message_replies" ON message_replies;
CREATE POLICY "insert_own_message_replies" ON message_replies FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_blog_posts" ON blog_posts;
CREATE POLICY "select_blog_posts" ON blog_posts FOR SELECT USING (status = 'published' OR auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_blog_posts" ON blog_posts;
CREATE POLICY "insert_own_blog_posts" ON blog_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_blog_posts" ON blog_posts;
CREATE POLICY "update_own_blog_posts" ON blog_posts FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_blog_posts" ON blog_posts;
CREATE POLICY "delete_own_blog_posts" ON blog_posts FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_reviews" ON reviews;
CREATE POLICY "select_own_reviews" ON reviews FOR SELECT USING (true);
DROP POLICY IF EXISTS "insert_own_reviews" ON reviews;
CREATE POLICY "insert_own_reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_inquiries" ON property_inquiries;
CREATE POLICY "select_own_inquiries" ON property_inquiries FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_inquiries" ON property_inquiries;
CREATE POLICY "insert_inquiries" ON property_inquiries FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "select_own_contacts" ON contacts;
CREATE POLICY "select_own_contacts" ON contacts FOR SELECT USING (true);
DROP POLICY IF EXISTS "insert_contacts" ON contacts;
CREATE POLICY "insert_contacts" ON contacts FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "select_own_subscriptions" ON subscriptions;
CREATE POLICY "select_own_subscriptions" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_subscriptions" ON subscriptions;
CREATE POLICY "insert_own_subscriptions" ON subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_properties_slug ON properties (slug);
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties (status);
CREATE INDEX IF NOT EXISTS idx_properties_district ON properties (district);
CREATE INDEX IF NOT EXISTS idx_properties_type ON properties (type);
CREATE INDEX IF NOT EXISTS idx_properties_user_id ON properties (user_id);
CREATE INDEX IF NOT EXISTS idx_properties_featured ON properties (featured);

-- =============================================
-- STEP 3: SEED DATA
-- =============================================

-- AGENTS (user_id is nullable for directory data)
INSERT INTO agents (id, user_id, name, email, phone, agency, bio, avatar_url, specialties, rating, reviews_count, listings_count, verified, experience_years, languages) VALUES
  ('a0000001-0000-0000-0000-000000000001', NULL, 'Claudine Mukamana', 'claudine@rwandaprop.rw', '+250 788 123 456', 'Kigali Premium Realty', 'Top-producing agent specializing in luxury villas in Kigali.', 'https://i.pravatar.cc/200?img=47', ARRAY['Luxury Villas', 'Apartments', 'Commercial'], 4.9, 127, 34, true, 8, ARRAY['English', 'Kinyarwanda', 'French']),
  ('a0000001-0000-0000-0000-000000000002', NULL, 'Eric Habimana', 'eric@rwandaprop.rw', '+250 788 234 567', 'Trust Properties Rwanda', 'Residential specialist covering Gasabo and Kicukiro districts.', 'https://i.pravatar.cc/200?img=12', ARRAY['Residential', 'Land', 'Apartments'], 4.7, 89, 28, true, 6, ARRAY['English', 'Kinyarwanda']),
  ('a0000001-0000-0000-0000-000000000003', NULL, 'Diane Uwase', 'diane@rwandaprop.rw', '+250 788 345 678', 'Prime Commercial RW', 'Commercial property expert helping businesses find office spaces.', 'https://i.pravatar.cc/200?img=45', ARRAY['Commercial', 'Office', 'Retail'], 4.8, 64, 19, true, 5, ARRAY['English', 'French', 'Kinyarwanda']),
  ('a0000001-0000-0000-0000-000000000004', NULL, 'Patrick Nshuti', 'patrick@rwandaprop.rw', '+250 788 456 789', 'LandTrust Rwanda', 'Land acquisition specialist covering all provinces.', 'https://i.pravatar.cc/200?img=33', ARRAY['Land', 'Agricultural', 'Development Sites'], 4.6, 52, 41, true, 7, ARRAY['English', 'Kinyarwanda']),
  ('a0000001-0000-0000-0000-000000000005', NULL, 'Marie Claire Ishimwe', 'marie@rwandaprop.rw', '+250 788 567 890', 'HomeFinders Kigali', 'Passionate about helping families find affordable housing.', 'https://i.pravatar.cc/200?img=32', ARRAY['Apartments', 'Townhouses', 'Affordable Housing'], 4.5, 43, 22, true, 4, ARRAY['English', 'Kinyarwanda']),
  ('a0000001-0000-0000-0000-000000000006', NULL, 'Jean Baptiste Mugisha', 'jean@rwandaprop.rw', '+250 788 678 901', 'Rwanda Estates', 'Senior agent with deep knowledge of Nyarugenge markets.', 'https://i.pravatar.cc/200?img=14', ARRAY['Residential', 'Villas', 'Penthouses'], 4.8, 98, 31, true, 10, ARRAY['English', 'Kinyarwanda', 'Swahili'])
ON CONFLICT (id) DO NOTHING;

-- DEVELOPERS
INSERT INTO developers (id, user_id, name, description, website, logo_url, verified, projects_count, specialties) VALUES
  ('d0000001-0000-0000-0000-000000000001', NULL, 'Rwanda Development Board Properties', 'Leading property developer with government-backed projects.', 'https://rdb.rw', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200&h=200&fit=crop', true, 15, ARRAY['Residential', 'Commercial', 'Mixed-Use']),
  ('d0000001-0000-0000-0000-000000000002', NULL, 'Kigali Hills Development', 'Premium hillside residential communities with stunning views.', 'https://kigalihills.rw', 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=200&h=200&fit=crop', true, 8, ARRAY['Luxury Villas', 'Gated Communities']),
  ('d0000001-0000-0000-0000-000000000003', NULL, 'AfriBuild Construction', 'Affordable housing solutions for Rwanda growing middle class.', 'https://afrbuild.rw', 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=200&h=200&fit=crop', true, 12, ARRAY['Affordable Housing', 'Apartments']),
  ('d0000001-0000-0000-0000-000000000004', NULL, 'Green Valley Estates', 'Sustainable and eco-friendly residential developments.', 'https://greenvalley.rw', 'https://images.unsplash.com/photo-1510076857177-7470076d4098?w=200&h=200&fit=crop', true, 6, ARRAY['Eco-Friendly', 'Sustainable'])
ON CONFLICT (id) DO NOTHING;

-- PROPERTIES (FOR SALE)
INSERT INTO properties (id, user_id, title, slug, description, price, currency, status, type, district, sector, bedrooms, bathrooms, area_sqm, plot_size_sqm, parking, furnished, amenities, features, images, verified, featured, views, agent_id, created_at) VALUES
  ('10000001-0000-0000-0000-000000000001', NULL, 'Luxury Villa in Nyarutarama', 'luxury-villa-nyarutarama', 'Stunning 4-bedroom villa in the prestigious Nyarutarama neighborhood.', 450000000, 'RWF', 'for-sale', 'villa', 'Gasabo', 'Nyarutarama', 4, 4, 350, 800, 3, true, ARRAY['Swimming Pool', 'Garden', '24/7 Security', 'Parking'], ARRAY['Smart Home', 'Staff Quarters'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800","alt":"Villa exterior"},{"id":"img2","url":"https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800","alt":"Garden view"}]'::jsonb, true, true, 342, 'a0000001-0000-0000-0000-000000000001', NOW() - INTERVAL '30 days'),
  ('10000001-0000-0000-0000-000000000002', NULL, 'Modern Apartment in Kimironko', 'modern-apartment-kimironko', 'Brand new 2-bedroom apartment in Kimironko. Close to shopping and schools.', 85000000, 'RWF', 'for-sale', 'apartment', 'Gasabo', 'Kimironko', 2, 2, 120, 120, 1, true, ARRAY['24/7 Security', 'Parking', 'Backup Power'], ARRAY['Modern Finishes'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800","alt":"Apartment interior"},{"id":"img2","url":"https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800","alt":"Living room"}]'::jsonb, true, true, 189, 'a0000001-0000-0000-0000-000000000002', NOW() - INTERVAL '25 days'),
  ('10000001-0000-0000-0000-000000000003', NULL, 'Commercial Office Space in CBD', 'commercial-office-cbd', 'Prime office space in Kigali CBD. 150 sqm with parking and 24/7 security.', 250000000, 'RWF', 'for-sale', 'commercial', 'Nyarugenge', 'Kacyiru', 0, 2, 150, 150, 5, false, ARRAY['Elevator', '24/7 Security', 'Parking', 'Internet Ready'], ARRAY['Open Plan'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1497366216548-37526070297c?w=800","alt":"Office space"}]'::jsonb, true, true, 98, 'a0000001-0000-0000-0000-000000000003', NOW() - INTERVAL '20 days'),
  ('10000001-0000-0000-0000-000000000004', NULL, 'Family Home in Kimironko', 'family-home-kimironko', 'Spacious 3-bedroom family home with large compound near schools.', 120000000, 'RWF', 'for-sale', 'house', 'Gasabo', 'Kimironko', 3, 2, 200, 400, 2, false, ARRAY['Garden', '24/7 Security', 'Parking'], ARRAY['Spacious Compound'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800","alt":"House exterior"}]'::jsonb, true, true, 156, 'a0000001-0000-0000-0000-000000000002', NOW() - INTERVAL '15 days'),
  ('10000001-0000-0000-0000-000000000005', NULL, 'Penthouse in Kacyiru', 'penthouse-kacyiru', 'Exclusive penthouse with panoramic city views near embassies.', 350000000, 'RWF', 'for-sale', 'apartment', 'Gasabo', 'Kacyiru', 3, 3, 200, 200, 2, true, ARRAY['Rooftop Terrace', '24/7 Security', 'Parking'], ARRAY['Panoramic Views'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800","alt":"Penthouse"}]'::jsonb, true, true, 267, 'a0000001-0000-0000-0000-000000000001', NOW() - INTERVAL '10 days'),
  ('10000001-0000-0000-0000-000000000006', NULL, 'Land for Sale in Bugesera', 'land-sale-bugesera', '500 sqm plot near the new airport. Great investment opportunity.', 35000000, 'RWF', 'for-sale', 'land', 'Bugesera', 'Busogo', 0, 0, 0, 500, 0, false, ARRAY[]::text[], ARRAY['Near Airport', 'Development Zone'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800","alt":"Land plot"}]'::jsonb, true, false, 89, 'a0000001-0000-0000-0000-000000000004', NOW() - INTERVAL '5 days'),
  ('10000001-0000-0000-0000-000000000007', NULL, 'Townhouse in Gacuriro', 'townhouse-gacuriro', 'Modern 3-bedroom townhouse with open plan living and private parking.', 180000000, 'RWF', 'for-sale', 'house', 'Gasabo', 'Gacuriro', 3, 2, 180, 250, 2, true, ARRAY['Garden', '24/7 Security', 'Parking'], ARRAY['Open Plan', 'Family Friendly'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800","alt":"Townhouse"}]'::jsonb, true, true, 203, 'a0000001-0000-0000-0000-000000000001', NOW() - INTERVAL '8 days'),
  ('10000001-0000-0000-0000-000000000008', NULL, 'Studio Apartment in Downtown', 'studio-apartment-downtown', 'Compact studio in downtown Kigali. Perfect for students or young professionals.', 45000000, 'RWF', 'for-sale', 'apartment', 'Nyarugenge', 'Downtown', 1, 1, 45, 45, 0, true, ARRAY['Furnished', '24/7 Security', 'Internet Ready'], ARRAY['Fully Furnished'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800","alt":"Studio"}]'::jsonb, false, true, 134, NULL, NOW() - INTERVAL '3 days')
ON CONFLICT (id) DO NOTHING;

-- PROPERTIES (FOR RENT)
INSERT INTO properties (id, user_id, title, slug, description, price, currency, status, type, district, sector, bedrooms, bathrooms, area_sqm, plot_size_sqm, parking, furnished, amenities, features, images, verified, featured, views, agent_id, created_at) VALUES
  ('10000001-0000-0000-0000-000000000009', NULL, 'Furnished Apartment in Nyarutarama', 'furnished-apartment-nyarutarama', 'Fully furnished 2-bedroom in prime Nyarutarama. All utilities included.', 800000, 'RWF', 'for-rent', 'apartment', 'Gasabo', 'Nyarutarama', 2, 2, 100, 100, 1, true, ARRAY['Furnished', '24/7 Security', 'Parking', 'Utilities Included'], ARRAY['All Inclusive'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800","alt":"Apartment"}]'::jsonb, true, true, 456, 'a0000001-0000-0000-0000-000000000005', NOW() - INTERVAL '7 days'),
  ('10000001-0000-0000-0000-000000000010', NULL, 'Office Space in Kanombe', 'office-space-kanombe', 'Modern office near Kigali International Airport. 80 sqm with parking.', 500000, 'RWF', 'for-rent', 'commercial', 'Kicukiro', 'Kanombe', 0, 1, 80, 80, 2, false, ARRAY['Internet Ready', 'Parking', '24/7 Security'], ARRAY['Near Airport'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1497366216548-37526070297c?w=800","alt":"Office"}]'::jsonb, false, true, 67, 'a0000001-0000-0000-0000-000000000003', NOW() - INTERVAL '12 days'),
  ('10000001-0000-0000-0000-000000000011', NULL, '3-Bedroom House in Kimironko', '3bedroom-house-kimironko', 'Spacious 3-bedroom house for rent near schools and shopping.', 600000, 'RWF', 'for-rent', 'house', 'Gasabo', 'Kimironko', 3, 2, 200, 350, 2, false, ARRAY['Garden', '24/7 Security', 'Parking'], ARRAY['Large Compound'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800","alt":"House"}]'::jsonb, true, true, 234, 'a0000001-0000-0000-0000-000000000002', NOW() - INTERVAL '4 days'),
  ('10000001-0000-0000-0000-000000000012', NULL, 'Luxury Villa for Rent in Gacuriro', 'luxury-villa-rent-gacuriro', 'Exclusive 5-bedroom villa with pool and staff quarters. Premium location.', 2500000, 'RWF', 'for-rent', 'villa', 'Gasabo', 'Gacuriro', 5, 4, 500, 1000, 3, true, ARRAY['Swimming Pool', 'Garden', '24/7 Security', 'Staff Quarters', 'Parking'], ARRAY['Premium Location'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800","alt":"Villa"}]'::jsonb, true, true, 178, 'a0000001-0000-0000-0000-000000000001', NOW() - INTERVAL '2 days')
ON CONFLICT (id) DO NOTHING;

-- TESTIMONIALS
INSERT INTO testimonials (id, name, role, content, rating, avatar_url, published) VALUES
  ('20000001-0000-0000-0000-000000000001', 'Sarah Johnson', 'Property Buyer', 'Found my dream home through Rwanda Prop in just two weeks! The agents were professional and the platform was easy to use.', 5, 'https://i.pravatar.cc/100?img=47', true),
  ('20000001-0000-0000-0000-000000000002', 'Jean-Pierre Ndayisaba', 'Real Estate Agent', 'As an agent, this platform has helped me reach more clients than ever before. The verification system builds trust.', 5, 'https://i.pravatar.cc/100?img=12', true),
  ('20000001-0000-0000-0000-000000000003', 'Emily Carter', 'Property Investor', 'Excellent platform for finding investment properties. The analytics and market data are very helpful.', 4, 'https://i.pravatar.cc/100?img=45', true),
  ('20000001-0000-0000-0000-000000000004', 'Patrick Mugisha', 'Tenant', 'Easy to find rental properties and communicate with landlords. The messaging system works great.', 5, 'https://i.pravatar.cc/100?img=33', true)
ON CONFLICT (id) DO NOTHING;

-- FAQs
INSERT INTO faqs (id, question, answer, sort_order, published) VALUES
  ('f0000001-0000-0000-0000-000000000001', 'How do I list my property on Rwanda Prop?', 'Sign up for an account, choose your role, and use the Create Listing feature in your dashboard.', 1, true),
  ('f0000001-0000-0000-0000-000000000002', 'How does property verification work?', 'Our team reviews submitted properties for authenticity. Verified properties get a trust badge.', 2, true),
  ('f0000001-0000-0000-0000-000000000003', 'Can I schedule property viewings through the platform?', 'Yes! Schedule viewings directly from the property detail page.', 3, true),
  ('f0000001-0000-0000-0000-000000000004', 'What are the subscription plans available?', 'Free (3 listings), Professional (20 listings, RWF 25,000/month), and Enterprise (unlimited, RWF 75,000/month).', 4, true),
  ('f0000001-0000-0000-0000-000000000005', 'How do I contact an agent or property owner?', 'Click Contact on any property or agent profile to start a conversation.', 5, true)
ON CONFLICT (id) DO NOTHING;

-- SITE SETTINGS
INSERT INTO site_settings (key, value, category, description) VALUES
  ('site_name', '"Rwanda Digital Property Marketplace"', 'general', 'Website name'),
  ('site_description', '"Discover, verify, rent and sell property across Rwanda"', 'general', 'Website description'),
  ('contact_email', '"info@rwandaprop.rw"', 'contact', 'Contact email'),
  ('contact_phone', '"+250 788 000 000"', 'contact', 'Contact phone'),
  ('business_hours', '"Mon-Fri 8:00-17:00, Sat 9:00-13:00"', 'contact', 'Business hours'),
  ('currency', '"RWF"', 'general', 'Default currency')

-- =============================================
-- STEP 4: CREATE ADMIN USER
-- Email: admin@rwandaprop.rw
-- Password: Admin123!
-- =============================================

-- Insert admin into auth.users with hashed password
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, confirmation_token, recovery_token, raw_app_meta_data, raw_user_meta_data, is_super_admin
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@rwandaprop.rw',
  crypt('Admin123!', gen_salt('bf')),
  now(),
  now(),
  now(),
  '',
  '',
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{}'::jsonb,
  false
)
ON CONFLICT (email) DO NOTHING;

-- Create admin profile
INSERT INTO profiles (id, full_name, email, phone, role, verified)
SELECT id, 'Admin User', 'admin@rwandaprop.rw', '+250 788 000 000', 'admin', true
FROM auth.users WHERE email = 'admin@rwandaprop.rw'
ON CONFLICT (id) DO UPDATE SET role = 'admin', verified = true;

-- Demo agent user
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, confirmation_token, recovery_token, raw_app_meta_data, raw_user_meta_data, is_super_admin
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'agent@rwandaprop.rw',
  crypt('Agent123!', gen_salt('bf')),
  now(),
  now(),
  now(),
  '',
  '',
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{}'::jsonb,
  false
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO profiles (id, full_name, email, phone, role, verified)
SELECT id, 'Claudine Mukamana', 'agent@rwandaprop.rw', '+250 788 123 456', 'agent', true
FROM auth.users WHERE email = 'agent@rwandaprop.rw'
ON CONFLICT (id) DO UPDATE SET role = 'agent', verified = true;

-- =============================================
-- DONE! Refresh your app at http://localhost:3000
--
-- LOGIN CREDENTIALS:
-- Admin: admin@rwandaprop.rw / Admin123!
-- Agent: agent@rwandaprop.rw / Agent123!
-- =============================================
