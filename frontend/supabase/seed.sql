-- =====================================================
-- SEED DATA: Rwanda Digital Property Marketplace
-- Run this in Supabase SQL Editor
-- =====================================================
-- NOTE: IDs use fixed UUIDs for consistency
-- =====================================================

-- =============================================
-- 1. AGENTS
-- =============================================
INSERT INTO agents (id, user_id, name, email, phone, agency, bio, avatar_url, specialties, rating, reviews_count, listings_count, verified, experience_years, languages)
VALUES
  ('00000000-0000-0000-0000-000000000001', NULL, 'Claudine Mukamana', 'claudine@rwandaprop.rw', '+250 788 123 456', 'Kigali Premium Realty', 'Top-producing agent specializing in luxury villas in Kigali. Over 8 years of experience helping families find their dream homes.', 'https://i.pravatar.cc/200?img=47', ARRAY['Luxury Villas', 'Apartments', 'Commercial'], 4.9, 127, 34, true, 8, ARRAY['English', 'Kinyarwanda', 'French']),
  ('00000000-0000-0000-0000-000000000002', NULL, 'Eric Habimana', 'eric@rwandaprop.rw', '+250 788 234 567', 'Trust Properties Rwanda', 'Residential specialist covering Gasabo and Kicukiro districts. Expert in first-time buyer guidance.', 'https://i.pravatar.cc/200?img=12', ARRAY['Residential', 'Land', 'Apartments'], 4.7, 89, 28, true, 6, ARRAY['English', 'Kinyarwanda']),
  ('00000000-0000-0000-0000-000000000003', NULL, 'Diane Uwase', 'diane@rwandaprop.rw', '+250 788 345 678', 'Prime Commercial RW', 'Commercial property expert helping businesses find the perfect office and retail spaces.', 'https://i.pravatar.cc/200?img=45', ARRAY['Commercial', 'Office', 'Retail'], 4.8, 64, 19, true, 5, ARRAY['English', 'French', 'Kinyarwanda']),
  ('00000000-0000-0000-0000-000000000004', NULL, 'Patrick Nshuti', 'patrick@rwandaprop.rw', '+250 788 456 789', 'LandTrust Rwanda', 'Land acquisition specialist covering all provinces. Expert in title verification.', 'https://i.pravatar.cc/200?img=33', ARRAY['Land', 'Agricultural', 'Development Sites'], 4.6, 52, 41, true, 7, ARRAY['English', 'Kinyarwanda']),
  ('00000000-0000-0000-0000-000000000005', NULL, 'Marie Claire Ishimwe', 'marie@rwandaprop.rw', '+250 788 567 890', 'HomeFinders Kigali', 'Passionate about helping families find affordable housing options.', 'https://i.pravatar.cc/200?img=32', ARRAY['Apartments', 'Townhouses', 'Affordable Housing'], 4.5, 43, 22, true, 4, ARRAY['English', 'Kinyarwanda']),
  ('00000000-0000-0000-0000-000000000006', NULL, 'Jean Baptiste Mugisha', 'jean@rwandaprop.rw', '+250 788 678 901', 'Rwanda Estates', 'Senior agent with deep knowledge of Nyarugenge and Kimironko markets.', 'https://i.pravatar.cc/200?img=14', ARRAY['Residential', 'Villas', 'Penthouses'], 4.8, 98, 31, true, 10, ARRAY['English', 'Kinyarwanda', 'Swahili'])
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 2. DEVELOPERS
-- =============================================
INSERT INTO developers (id, user_id, name, description, website, logo_url, verified, projects_count, specialties)
VALUES
  ('00000000-0000-0000-0000-000000000010', NULL, 'Rwanda Development Board Properties', 'Leading property developer with government-backed projects across Kigali and secondary cities.', 'https://rdb.rw', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200&h=200&fit=crop', true, 15, ARRAY['Residential', 'Commercial', 'Mixed-Use']),
  ('00000000-0000-0000-0000-000000000011', NULL, 'Kigali Hills Development', 'Premium hillside residential communities with stunning views of the city.', 'https://kigalihills.rw', 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=200&h=200&fit=crop', true, 8, ARRAY['Luxury Villas', 'Gated Communities']),
  ('00000000-0000-0000-0000-000000000012', NULL, 'AfriBuild Construction', 'Affordable housing solutions for Rwanda growing middle class.', 'https://afrbuild.rw', 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=200&h=200&fit=crop', true, 12, ARRAY['Affordable Housing', 'Apartments']),
  ('00000000-0000-0000-0000-000000000013', NULL, 'Green Valley Estates', 'Sustainable and eco-friendly residential developments.', 'https://greenvalley.rw', 'https://images.unsplash.com/photo-1510076857177-7470076d4098?w=200&h=200&fit=crop', true, 6, ARRAY['Eco-Friendly', 'Sustainable', 'Garden Communities'])
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 3. PROPERTIES (For Sale)
-- =============================================
INSERT INTO properties (id, user_id, title, slug, description, price, currency, status, type, district, sector, bedrooms, bathrooms, area_sqm, plot_size_sqm, parking, furnished, amenities, features, images, verified, featured, views, agent_id, created_at)
VALUES
  ('00000000-0000-0000-0000-000000000020', NULL, 'Luxury Villa in Nyarutarama', 'luxury-villa-nyarutarama', 'Stunning 4-bedroom villa in the prestigious Nyarutarama neighborhood. Features modern kitchen, spacious living areas, private garden, and swimming pool. Perfect for families seeking luxury living in Kigali.', 450000000, 'RWF', 'for-sale', 'villa', 'Gasabo', 'Nyarutarama', 4, 4, 350, 800, 3, true, ARRAY['Swimming Pool', 'Garden', '24/7 Security', 'Modern Kitchen', 'Parking'], ARRAY['Central AC', 'Smart Home', 'Staff Quarters'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800","alt":"Property exterior view"},{"id":"img2","url":"https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800","alt":"Property garden view"},{"id":"img3","url":"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800","alt":"Property interior"}]'::jsonb, true, true, 342, '00000000-0000-0000-0000-000000000001', NOW() - INTERVAL '30 days'),

  ('00000000-0000-0000-0000-000000000021', NULL, 'Modern Apartment in Kimironko', 'modern-apartment-kimironko', 'Brand new 2-bedroom apartment in Kimironko. Close to shopping centers, schools, and public transport. Ideal for young professionals.', 85000000, 'RWF', 'for-sale', 'apartment', 'Gasabo', 'Kimironko', 2, 2, 120, 120, 1, true, ARRAY['24/7 Security', 'Parking', 'Backup Power'], ARRAY['Modern Finishes'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800","alt":"Apartment interior"},{"id":"img2","url":"https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800","alt":"Living room"}]'::jsonb, true, true, 189, '00000000-0000-0000-0000-000000000002', NOW() - INTERVAL '25 days'),

  ('00000000-0000-0000-0000-000000000022', NULL, 'Commercial Office Space in CBD', 'commercial-office-cbd', 'Prime office space in Kigali Central Business District. 150 sqm with parking, 24/7 security, and elevator access. Perfect for startups and established businesses.', 250000000, 'RWF', 'for-sale', 'commercial', 'Nyarugenge', 'Kacyiru', 0, 2, 150, 150, 5, false, ARRAY['Elevator', '24/7 Security', 'Parking', 'Internet Ready'], ARRAY['Open Plan'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1497366216548-37526070297c?w=800","alt":"Office space"},{"id":"img2","url":"https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800","alt":"Office interior"}]'::jsonb, true, true, 98, '00000000-0000-0000-0000-000000000003', NOW() - INTERVAL '20 days'),

  ('00000000-0000-0000-0000-000000000023', NULL, 'Family Home in Kimironko', 'family-home-kimironko', 'Spacious 3-bedroom family home with large compound. Close to schools and hospitals. Good investment opportunity.', 120000000, 'RWF', 'for-sale', 'house', 'Gasabo', 'Kimironko', 3, 2, 200, 400, 2, false, ARRAY['Garden', '24/7 Security', 'Parking'], ARRAY['Spacious Compound'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800","alt":"House exterior"},{"id":"img2","url":"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800","alt":"House garden"}]'::jsonb, true, true, 156, '00000000-0000-0000-0000-000000000002', NOW() - INTERVAL '15 days'),

  ('00000000-0000-0000-0000-000000000024', NULL, 'Penthouse in Kacyiru', 'penthouse-kacyiru', 'Exclusive penthouse apartment with panoramic city views. 3 bedrooms, modern finishes, rooftop terrace. Premium location near embassies.', 350000000, 'RWF', 'for-sale', 'apartment', 'Gasabo', 'Kacyiru', 3, 3, 200, 200, 2, true, ARRAY['Rooftop Terrace', '24/7 Security', 'Parking', 'City Views'], ARRAY['Panoramic Views', 'Modern Finishes'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800","alt":"Penthouse exterior"},{"id":"img2","url":"https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800","alt":"Penthouse view"}]'::jsonb, true, true, 267, '00000000-0000-0000-0000-000000000001', NOW() - INTERVAL '10 days'),

  ('00000000-0000-0000-0000-000000000025', NULL, 'Land for Sale in Bugesera', 'land-sale-bugesera', '500 sqm plot of land in Bugesera new city development area. Strategic location near the new airport. Great investment opportunity.', 35000000, 'RWF', 'for-sale', 'land', 'Bugesera', 'Busogo', 0, 0, 0, 500, 0, false, ARRAY[], ARRAY['Near Airport', 'Development Zone'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800","alt":"Land plot"}]'::jsonb, true, false, 89, '00000000-0000-0000-0000-000000000004', NOW() - INTERVAL '5 days'),

  ('00000000-0000-0000-0000-000000000026', NULL, 'Townhouse in Gacuriro', 'townhouse-gacuriro', 'Modern 3-bedroom townhouse in Gacuriro. Open plan living, private parking, and shared amenities. Family-friendly neighborhood.', 180000000, 'RWF', 'for-sale', 'house', 'Gasabo', 'Gacuriro', 3, 2, 180, 250, 2, true, ARRAY['Garden', '24/7 Security', 'Parking'], ARRAY['Open Plan', 'Family Friendly'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800","alt":"Townhouse exterior"},{"id":"img2","url":"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800","alt":"Townhouse interior"}]'::jsonb, true, true, 203, '00000000-0000-0000-0000-000000000001', NOW() - INTERVAL '8 days'),

  ('00000000-0000-0000-0000-000000000027', NULL, 'Studio Apartment in Downtown', 'studio-apartment-downtown', 'Compact studio apartment in Kigali downtown. Perfect for students or young professionals. Fully furnished with modern amenities.', 45000000, 'RWF', 'for-sale', 'apartment', 'Nyarugenge', 'Downtown', 1, 1, 45, 45, 0, true, ARRAY['Furnished', '24/7 Security', 'Internet Ready'], ARRAY['Fully Furnished', 'Central Location'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800","alt":"Studio apartment"},{"id":"img2","url":"https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800","alt":"Studio interior"}]'::jsonb, false, true, 134, NULL, NOW() - INTERVAL '3 days')
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 4. PROPERTIES (For Rent)
-- =============================================
INSERT INTO properties (id, user_id, title, slug, description, price, currency, status, type, district, sector, bedrooms, bathrooms, area_sqm, plot_size_sqm, parking, furnished, amenities, features, images, verified, featured, views, agent_id, created_at)
VALUES
  ('00000000-0000-0000-0000-000000000030', NULL, 'Furnished Apartment in Nyarutarama', 'furnished-apartment-nyarutarama', 'Fully furnished 2-bedroom apartment in prime Nyarutarama location. All utilities included. Available immediately.', 800000, 'RWF', 'for-rent', 'apartment', 'Gasabo', 'Nyarutarama', 2, 2, 100, 100, 1, true, ARRAY['Furnished', '24/7 Security', 'Parking', 'Utilities Included'], ARRAY['All Inclusive'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800","alt":"Apartment interior"},{"id":"img2","url":"https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800","alt":"Living room"}]'::jsonb, true, true, 456, '00000000-0000-0000-0000-000000000005', NOW() - INTERVAL '7 days'),

  ('00000000-0000-0000-0000-000000000031', NULL, 'Office Space in Kanombe', 'office-space-kanombe', 'Modern office space near Kigali International Airport. 80 sqm with parking and high-speed internet. Ideal for logistics companies.', 500000, 'RWF', 'for-rent', 'commercial', 'Kicukiro', 'Kanombe', 0, 1, 80, 80, 2, false, ARRAY['Internet Ready', 'Parking', '24/7 Security'], ARRAY['Near Airport'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1497366216548-37526070297c?w=800","alt":"Office space"},{"id":"img2","url":"https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800","alt":"Office interior"}]'::jsonb, false, true, 67, '00000000-0000-0000-0000-000000000003', NOW() - INTERVAL '12 days'),

  ('00000000-0000-0000-0000-000000000032', NULL, '3-Bedroom House in Kimironko', '3bedroom-house-kimironko', 'Spacious 3-bedroom house available for rent. Large compound, near schools and shopping. Family-friendly area.', 600000, 'RWF', 'for-rent', 'house', 'Gasabo', 'Kimironko', 3, 2, 200, 350, 2, false, ARRAY['Garden', '24/7 Security', 'Parking'], ARRAY['Large Compound', 'Family Friendly'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800","alt":"House exterior"},{"id":"img2","url":"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800","alt":"House garden"}]'::jsonb, true, true, 234, '00000000-0000-0000-0000-000000000002', NOW() - INTERVAL '4 days'),

  ('00000000-0000-0000-0000-000000000033', NULL, 'Luxury Villa for Rent in Gacuriro', 'luxury-villa-rent-gacuriro', 'Exclusive 5-bedroom villa available for long-term rent. Swimming pool, staff quarters, and 24/7 security. Premium location.', 2500000, 'RWF', 'for-rent', 'villa', 'Gasabo', 'Gacuriro', 5, 4, 500, 1000, 3, true, ARRAY['Swimming Pool', 'Garden', '24/7 Security', 'Staff Quarters', 'Parking'], ARRAY['Premium Location', 'Long Term'], '[{"id":"img1","url":"https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800","alt":"Villa exterior"},{"id":"img2","url":"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800","alt":"Villa pool"}]'::jsonb, true, true, 178, '00000000-0000-0000-0000-000000000001', NOW() - INTERVAL '2 days')
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 5. TESTIMONIALS
-- =============================================
INSERT INTO testimonials (id, name, role, content, rating, avatar_url, published)
VALUES
  ('00000000-0000-0000-0000-000000000040', 'Sarah Johnson', 'Property Buyer', 'Found my dream home through Rwanda Prop in just two weeks! The agents were professional and the platform was easy to use.', 5, 'https://i.pravatar.cc/100?img=47', true),
  ('00000000-0000-0000-0000-000000000041', 'Jean-Pierre Ndayisaba', 'Real Estate Agent', 'As an agent, this platform has helped me reach more clients than ever before. The verification system builds trust.', 5, 'https://i.pravatar.cc/100?img=12', true),
  ('00000000-0000-0000-0000-000000000042', 'Emily Carter', 'Property Investor', 'Excellent platform for finding investment properties. The analytics and market data are very helpful.', 4, 'https://i.pravatar.cc/100?img=45', true),
  ('00000000-0000-0000-0000-000000000043', 'Patrick Mugisha', 'Tenant', 'Easy to find rental properties and communicate with landlords. The messaging system works great.', 5, 'https://i.pravatar.cc/100?img=33', true)
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 6. FAQs
-- =============================================
INSERT INTO faqs (id, question, answer, sort_order, published)
VALUES
  ('00000000-0000-0000-0000-000000000050', 'How do I list my property on Rwanda Prop?', 'Sign up for an account, choose your role (owner, agent, or developer), and use the "Create Listing" feature in your dashboard to add your property with photos and details.', 1, true),
  ('00000000-0000-0000-0000-000000000051', 'How does property verification work?', 'Our team reviews submitted properties for authenticity. Verified properties receive a trust badge and get priority placement in search results.', 2, true),
  ('00000000-0000-0000-0000-000000000052', 'Can I schedule property viewings through the platform?', 'Yes! You can schedule viewings directly from the property detail page. The agent or owner will be notified and can confirm the appointment.', 3, true),
  ('00000000-0000-0000-0000-000000000053', 'What are the subscription plans available?', 'We offer Free (3 listings), Professional (20 listings, RWF 25,000/month), and Enterprise (unlimited, RWF 75,000/month) plans.', 4, true),
  ('00000000-0000-0000-0000-000000000054', 'How do I contact an agent or property owner?', 'Click "Contact" or "Send Message" on any property or agent profile to start a conversation through our secure messaging system.', 5, true)
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- 7. SITE SETTINGS
-- =============================================
INSERT INTO site_settings (key, value, category, description)
VALUES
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
-- DONE! Run this in Supabase SQL Editor
-- Then refresh your app at http://localhost:3000
-- =============================================
