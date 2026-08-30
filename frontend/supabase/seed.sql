-- =====================================================
-- SEED DATA: Rwanda Digital Property Marketplace
-- Run this in Supabase SQL Editor AFTER setup-database.sql
-- =====================================================

-- =============================================
-- 1. PROFILES (Users)
-- =============================================
-- Note: Profiles are auto-created on signup via trigger.
-- We'll create admin profile manually.

-- Admin profile (you'll need to sign up first, then update role)
-- INSERT INTO profiles (id, full_name, email, role, verified) VALUES
--   ('your-user-id', 'Admin User', 'admin@rwandaprop.rw', 'admin', true)
-- ON CONFLICT (id) DO UPDATE SET role = 'admin', verified = true;

-- =============================================
-- 2. AGENTS
-- =============================================
INSERT INTO agents (id, name, email, phone, agency, bio, avatar_url, specialties, rating, reviews_count, listings_count, verified, experience_years, languages) VALUES
  ('a1', 'Claudine Mukamana', 'claudine@rwandaprop.rw', '+250 788 123 456', 'Kigali Premium Realty', 'Top-producing agent specializing in luxury villas in Kigali. Over 8 years of experience helping families find their dream homes.', 'https://i.pravatar.cc/200?img=47', ARRAY['Luxury Villas', 'Apartments', 'Commercial'], 4.9, 127, 34, true, 8, ARRAY['English', 'Kinyarwanda', 'French']),
  ('a2', 'Eric Habimana', 'eric@rwandaprop.rw', '+250 788 234 567', 'Trust Properties Rwanda', 'Residential specialist covering Gasabo and Kicukiro districts. Expert in first-time buyer guidance.', 'https://i.pravatar.cc/200?img=12', ARRAY['Residential', 'Land', 'Apartments'], 4.7, 89, 28, true, 6, ARRAY['English', 'Kinyarwanda']),
  ('a3', 'Diane Uwase', 'diane@rwandaprop.rw', '+250 788 345 678', 'Prime Commercial RW', 'Commercial property expert helping businesses find the perfect office and retail spaces.', 'https://i.pravatar.cc/200?img=45', ARRAY['Commercial', 'Office', 'Retail'], 4.8, 64, 19, true, 5, ARRAY['English', 'French', 'Kinyarwanda']),
  ('a4', 'Patrick Nshuti', 'patrick@rwandaprop.rw', '+250 788 456 789', 'LandTrust Rwanda', 'Land acquisition specialist covering all provinces. Expert in title verification.', 'https://i.pravatar.cc/200?img=33', ARRAY['Land', 'Agricultural', 'Development Sites'], 4.6, 52, 41, true, 7, ARRAY['English', 'Kinyarwanda']),
  ('a5', 'Marie Claire Ishimwe', 'marie@rwandaprop.rw', '+250 788 567 890', 'HomeFinders Kigali', 'Passionate about helping families find affordable housing options.', 'https://i.pravatar.cc/200?img=32', ARRAY['Apartments', 'Townhouses', 'Affordable Housing'], 4.5, 43, 22, true, 4, ARRAY['English', 'Kinyarwanda']),
  ('a6', 'Jean Baptiste Mugisha', 'jean@rwandaprop.rw', '+250 788 678 901', 'Rwanda Estates', 'Senior agent with deep knowledge of Nyarugenge and Kimironko markets.', 'https://i.pravatar.cc/200?img=14', ARRAY['Residential', 'Villas', 'Penthouses'], 4.8, 98, 31, true, 10, ARRAY['English', 'Kinyarwanda', 'Swahili'])
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 3. DEVELOPERS
-- =============================================
INSERT INTO developers (id, name, description, website, logo_url, verified, projects_count, specialties) VALUES
  ('d1', 'Rwanda Development Board Properties', 'Leading property developer with government-backed projects across Kigali and secondary cities.', 'https://rdb.rw', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200&h=200&fit=crop', true, 15, ARRAY['Residential', 'Commercial', 'Mixed-Use']),
  ('d2', 'Kigali Hills Development', 'Premium hillside residential communities with stunning views of the city.', 'https://kigalihills.rw', 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=200&h=200&fit=crop', true, 8, ARRAY['Luxury Villas', 'Gated Communities']),
  ('d3', 'AfriBuild Construction', 'Affordable housing solutions for Rwanda growing middle class.', 'https://afrbuild.rw', 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=200&h=200&fit=crop', true, 12, ARRAY['Affordable Housing', 'Apartments']),
  ('d4', 'Green Valley Estates', 'Sustainable and eco-friendly residential developments.', 'https://greenvalley.rw', 'https://images.unsplash.com/photo-1510076857177-7470076d4098?w=200&h=200&fit=crop', true, 6, ARRAY['Eco-Friendly', 'Sustainable', 'Garden Communities'])
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 4. PROPERTIES (For Sale)
-- =============================================
INSERT INTO properties (id, title, slug, description, price, currency, status, type, district, sector, bedrooms, bathrooms, land_size, parking, furnished, garden, pool, security, featured, verified, views, user_id, created_at) VALUES
  ('p1', 'Luxury Villa in Nyarutarama', 'luxury-villa-nyarutarama', 'Stunning 4-bedroom villa in the prestigious Nyarutarama neighborhood. Features modern kitchen, spacious living areas, private garden, and swimming pool. Perfect for families seeking luxury living in Kigali.', 450000000, 'RWF', 'for-sale', 'villa', 'Gasabo', 'Nyarutarama', 4, 4, 800, 3, true, true, true, true, true, true, 342, NULL, NOW() - INTERVAL '30 days'),
  ('p2', 'Modern Apartment in Kimironko', 'modern-apartment-kimironko', 'Brand new 2-bedroom apartment in Kimironko. Close to shopping centers, schools, and public transport. Ideal for young professionals.', 85000000, 'RWF', 'for-sale', 'apartment', 'Gasabo', 'Kimironko', 2, 2, 120, 1, true, false, false, true, true, true, 189, NULL, NOW() - INTERVAL '25 days'),
  ('p3', 'Commercial Office Space in CBD', 'commercial-office-cbd', 'Prime office space in Kigali Central Business District. 150 sqm with parking, 24/7 security, and elevator access. Perfect for startups and established businesses.', 250000000, 'RWF', 'for-sale', 'commercial', 'Nyarugenge', 'Kacyiru', 0, 2, 150, 5, false, false, false, true, true, true, 98, NULL, NOW() - INTERVAL '20 days'),
  ('p4', 'Family Home in Kimironko', 'family-home-kimironko', 'Spacious 3-bedroom family home with large compound. Close to schools and hospitals. Good investment opportunity.', 120000000, 'RWF', 'for-sale', 'house', 'Gasabo', 'Kimironko', 3, 2, 400, 2, false, true, false, true, true, true, 156, NULL, NOW() - INTERVAL '15 days'),
  ('p5', 'Penthouse in Kacyiru', 'penthouse-kacyiru', 'Exclusive penthouse apartment with panoramic city views. 3 bedrooms, modern finishes, rooftop terrace. Premium location near embassies.', 350000000, 'RWF', 'for-sale', 'apartment', 'Gasabo', 'Kacyiru', 3, 3, 200, 2, true, false, false, true, true, true, 267, NULL, NOW() - INTERVAL '10 days'),
  ('p6', 'Land for Sale in Bugesera', 'land-sale-bugesera', '500 sqm plot of land in Bugesera new city development area. Strategic location near the new airport. Great investment opportunity.', 35000000, 'RWF', 'for-sale', 'land', 'Bugesera', 'Busogo', 0, 0, 500, 0, false, false, false, false, false, true, 89, NULL, NOW() - INTERVAL '5 days'),
  ('p7', 'Townhouse in Gacuriro', 'townhouse-gacuriro', 'Modern 3-bedroom townhouse in Gacuriro. Open plan living, private parking, and shared amenities. Family-friendly neighborhood.', 180000000, 'RWF', 'for-sale', 'townhouse', 'Gasabo', 'Gacuriro', 3, 2, 250, 2, true, true, false, true, true, true, 203, NULL, NOW() - INTERVAL '8 days'),
  ('p8', 'Studio Apartment in Downtown', 'studio-apartment-downtown', 'Compact studio apartment in Kigali downtown. Perfect for students or young professionals. Fully furnished with modern amenities.', 45000000, 'RWF', 'for-sale', 'apartment', 'Nyarugenge', 'Downtown', 1, 1, 45, 0, true, false, false, true, false, true, 134, NULL, NOW() - INTERVAL '3 days')
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 5. PROPERTIES (For Rent)
-- =============================================
INSERT INTO properties (id, title, slug, description, price, currency, status, type, district, sector, bedrooms, bathrooms, land_size, parking, furnished, garden, pool, security, featured, verified, views, user_id, created_at) VALUES
  ('p9', 'Furnished Apartment in Nyarutarama', 'furnished-apartment-nyarutarama', 'Fully furnished 2-bedroom apartment in prime Nyarutarama location. All utilities included. Available immediately.', 800000, 'RWF', 'for-rent', 'apartment', 'Gasabo', 'Nyarutarama', 2, 2, 100, 1, true, false, false, true, true, true, 456, NULL, NOW() - INTERVAL '7 days'),
  ('p10', 'Office Space in Kanombe', 'office-space-kanombe', 'Modern office space near Kigali International Airport. 80 sqm with parking and high-speed internet. Ideal for logistics companies.', 500000, 'RWF', 'for-rent', 'commercial', 'Kicukiro', 'Kanombe', 0, 1, 80, 2, false, false, false, true, false, true, 67, NULL, NOW() - INTERVAL '12 days'),
  ('p11', '3-Bedroom House in Kimironko', '3bedroom-house-kimironko', 'Spacious 3-bedroom house available for rent. Large compound, near schools and shopping. Family-friendly area.', 600000, 'RWF', 'for-rent', 'house', 'Gasabo', 'Kimironko', 3, 2, 350, 2, false, true, false, true, true, true, 234, NULL, NOW() - INTERVAL '4 days'),
  ('p12', 'Luxury Villa for Rent in Gacuriro', 'luxury-villa-rent-gacuriro', 'Exclusive 5-bedroom villa available for long-term rent. Swimming pool, staff quarters, and 24/7 security. Premium location.', 2500000, 'RWF', 'for-rent', 'villa', 'Gasabo', 'Gacuriro', 5, 4, 1000, 3, true, true, true, true, true, true, 178, NULL, NOW() - INTERVAL '2 days')
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 6. TESTIMONIALS
-- =============================================
INSERT INTO testimonials (id, name, role, content, rating, avatar_url, published) VALUES
  ('t1', 'Sarah Johnson', 'Property Buyer', 'Found my dream home through Rwanda Prop in just two weeks! The agents were professional and the platform was easy to use.', 5, 'https://i.pravatar.cc/100?img=47', true),
  ('t2', 'Jean-Pierre Ndayisaba', 'Real Estate Agent', 'As an agent, this platform has helped me reach more clients than ever before. The verification system builds trust.', 5, 'https://i.pravatar.cc/100?img=12', true),
  ('t3', 'Emily Carter', 'Property Investor', 'Excellent platform for finding investment properties. The analytics and market data are very helpful.', 4, 'https://i.pravatar.cc/100?img=45', true),
  ('t4', 'Patrick Mugisha', 'Tenant', 'Easy to find rental properties and communicate with landlords. The messaging system works great.', 5, 'https://i.pravatar.cc/100?img=33', true)
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 7. BLOG POSTS
-- =============================================
INSERT INTO blog_posts (id, user_id, title, slug, excerpt, content, image_url, status, published_at) VALUES
  ('b1', NULL, 'Top 10 Neighborhoods to Live in Kigali', 'top-10-neighborhoods-kigali', 'Discover the best neighborhoods in Kigali for families, professionals, and investors.', 'Kigali offers diverse neighborhoods for every lifestyle...', 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800', 'published', NOW() - INTERVAL '10 days'),
  ('b2', NULL, 'Real Estate Investment Guide for Rwanda', 'real-estate-investment-rwanda', 'A comprehensive guide to investing in Rwandan real estate market.', 'Rwanda real estate market continues to grow rapidly...', 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800', 'published', NOW() - INTERVAL '5 days'),
  ('b3', NULL, 'How to Verify Property Documents in Rwanda', 'verify-property-documents-rwanda', 'Learn how to verify property ownership and legal documents before purchasing.', 'Property verification is crucial before any real estate transaction...', 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800', 'published', NOW() - INTERVAL '2 days')
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 8. FAQs
-- =============================================
INSERT INTO faqs (id, question, answer, sort_order, published) VALUES
  ('f1', 'How do I list my property on Rwanda Prop?', 'Sign up for an account, choose your role (owner, agent, or developer), and use the "Create Listing" feature in your dashboard to add your property with photos and details.', 1, true),
  ('f2', 'How does property verification work?', 'Our team reviews submitted properties for authenticity. Verified properties receive a trust badge and get priority placement in search results.', 2, true),
  ('f3', 'Can I schedule property viewings through the platform?', 'Yes! You can schedule viewings directly from the property detail page. The agent or owner will be notified and can confirm the appointment.', 3, true),
  ('f4', 'What are the subscription plans available?', 'We offer Free (3 listings), Professional (20 listings, RWF 25,000/month), and Enterprise (unlimited, RWF 75,000/month) plans.', 4, true),
  ('f5', 'How do I contact an agent or property owner?', 'Click "Contact" or "Send Message" on any property or agent profile to start a conversation through our secure messaging system.', 5, true)
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 9. SITE SETTINGS
-- =============================================
INSERT INTO site_settings (key, value, category, description) VALUES
  ('site_name', '"Rwanda Digital Property Marketplace"', 'general', 'Website name'),
  ('site_description', '"Discover, verify, rent and sell property across Rwanda"', 'general', 'Website description'),
  ('contact_email', '"info@rwandaprop.rw"', 'contact', 'Contact email'),
  ('contact_phone', '"+250 788 000 000"', 'contact', 'Contact phone'),
  ('business_hours', '"Mon-Fri 8:00-17:00, Sat 9:00-13:00"', 'contact', 'Business hours'),
  ('currency', '"RWF"', 'general', 'Default currency'),
  ('featured_limit', '6', 'listings', 'Number of featured properties on homepage'),
  ('listing_limit_free', '3', 'subscriptions', 'Max listings for free plan'),
  ('listing_limit_pro', '20', 'subscriptions', 'Max listings for pro plan')
ON CONFLICT (key) DO NOTHING;

-- =============================================
-- 10. PROPERTY IMAGES
-- =============================================
-- Add images to properties
UPDATE properties SET images = '[
  {"id": "img1", "url": "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800", "alt": "Property exterior view"},
  {"id": "img2", "url": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800", "alt": "Property garden view"},
  {"id": "img3", "url": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800", "alt": "Property interior"}
]'::jsonb WHERE id IN ('p1', 'p5', 'p7');

UPDATE properties SET images = '[
  {"id": "img1", "url": "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800", "alt": "Apartment interior"},
  {"id": "img2", "url": "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800", "alt": "Living room"}
]'::jsonb WHERE id IN ('p2', 'p9');

UPDATE properties SET images = '[
  {"id": "img1", "url": "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800", "alt": "Office space"},
  {"id": "img2", "url": "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800", "alt": "Office interior"}
]'::jsonb WHERE id IN ('p3', 'p10');

UPDATE properties SET images = '[
  {"id": "img1", "url": "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800", "alt": "House exterior"},
  {"id": "img2", "url": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800", "alt": "House garden"}
]'::jsonb WHERE id IN ('p4', 'p11');

UPDATE properties SET images = '[
  {"id": "img1", "url": "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800", "alt": "Land plot"}
]'::jsonb WHERE id = 'p6';

UPDATE properties SET images = '[
  {"id": "img1", "url": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800", "alt": "Studio apartment"},
  {"id": "img2", "url": "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800", "alt": "Studio interior"}
]'::jsonb WHERE id = 'p8';

UPDATE properties SET images = '[
  {"id": "img1", "url": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800", "alt": "Villa exterior"},
  {"id": "img2", "url": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800", "alt": "Villa pool"}
]'::jsonb WHERE id = 'p12';

-- =============================================
-- DONE! Run this in Supabase SQL Editor
-- Then refresh your app at http://localhost:3000
-- =============================================
