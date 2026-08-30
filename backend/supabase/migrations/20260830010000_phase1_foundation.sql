/*
================================================================================
  PHASE 1: Foundation Tables & Security
  Rwanda Digital Property Marketplace
================================================================================

  New Tables:
    1. contacts              — Contact form submissions
    2. site_settings         — CMS configuration (banners, SEO, platform config)
    3. reviews               — Agent/property reviews
    4. property_inquiries    — Contact-agent inquiries from property pages

  Fixes:
    5. updated_at triggers   — Auto-update timestamps on all mutable tables
    6. Admin RLS enforcement — Admin-only write policies at DB level
    7. Testimonials/FAQs     — Tighten to admin-only writes
    8. notifications         — Allow SECURITY DEFINER triggers to insert

================================================================================
*/

-- ============================================================================
-- 1. CONTACTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
  replied_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- Anyone can submit a contact form (even anonymous)
CREATE POLICY "insert_contact_anyone"
  ON contacts FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only admin can read contact submissions
CREATE POLICY "admin_select_contacts"
  ON contacts FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Only admin can update contact status
CREATE POLICY "admin_update_contacts"
  ON contacts FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Only admin can delete contacts
CREATE POLICY "admin_delete_contacts"
  ON contacts FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE INDEX idx_contacts_status ON contacts(status);
CREATE INDEX idx_contacts_created_at ON contacts(created_at DESC);


-- ============================================================================
-- 2. SITE SETTINGS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  category text NOT NULL DEFAULT 'general' CHECK (category IN ('general', 'seo', 'banner', 'contact', 'features', 'social')),
  description text,
  updated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read settings (needed for public site)
CREATE POLICY "public_read_settings"
  ON site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

-- Only admin can modify settings
CREATE POLICY "admin_update_settings"
  ON site_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Only admin can insert settings
CREATE POLICY "admin_insert_settings"
  ON site_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- Only admin can delete settings
CREATE POLICY "admin_delete_settings"
  ON site_settings FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE UNIQUE INDEX idx_settings_key ON site_settings(key);

-- Seed default settings
INSERT INTO site_settings (key, value, category, description) VALUES
  ('site_name', '"Rwanda Digital Property Marketplace"', 'general', 'Display name of the platform'),
  ('site_email', '"hello@rwandaprop.rw"', 'contact', 'Primary contact email'),
  ('site_phone', '"+250 788 100 200"', 'contact', 'Primary contact phone'),
  ('site_address', '"KG 9 Ave, Nyarutarama, Kigali, Rwanda"', 'contact', 'Physical address'),
  ('meta_title', '"Rwanda Digital Property Marketplace"', 'seo', 'Default page title'),
  ('meta_description', '"Discover, verify, rent and sell property across Rwanda with transparency and trust."', 'seo', 'Default meta description'),
  ('meta_keywords', '"Rwanda property, Kigali real estate, property for sale, property for rent"', 'seo', 'Default meta keywords'),
  ('banner_title', '"Find Your Dream Home in Rwanda"', 'banner', 'Homepage hero title'),
  ('banner_subtitle', '"Discover verified properties for sale and rent across Kigali and beyond."', 'banner', 'Homepage hero subtitle'),
  ('banner_image', '"https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg"', 'banner', 'Homepage hero background image'),
  ('enable_registration', 'true', 'features', 'Allow new user signups'),
  ('require_verification', 'true', 'features', 'Require property verification before listing'),
  ('enable_map_search', 'true', 'features', 'Show map on search pages'),
  ('enable_messaging', 'true', 'features', 'Allow user-to-user messaging'),
  ('maintenance_mode', 'false', 'features', 'Put site in maintenance mode'),
  ('facebook_url', '""', 'social', 'Facebook page URL'),
  ('twitter_url', '""', 'social', 'Twitter/X page URL'),
  ('linkedin_url', '""', 'social', 'LinkedIn page URL'),
  ('instagram_url', '""', 'social', 'Instagram page URL')
ON CONFLICT (key) DO NOTHING;


-- ============================================================================
-- 3. REVIEWS TABLE (Agent Reviews)
-- ============================================================================
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id uuid NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id uuid REFERENCES properties(id) ON DELETE SET NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title text,
  content text NOT NULL,
  helpful_count integer DEFAULT 0,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Public read for published reviews
CREATE POLICY "public_read_reviews"
  ON reviews FOR SELECT
  TO anon, authenticated
  USING (published = true);

-- Users can read their own reviews (even unpublished)
CREATE POLICY "own_read_reviews"
  ON reviews FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Admin can read all reviews
CREATE POLICY "admin_read_reviews"
  ON reviews FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Authenticated users can create reviews
CREATE POLICY "auth_insert_reviews"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own reviews
CREATE POLICY "own_update_reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own reviews, admin can delete any
CREATE POLICY "own_delete_reviews"
  ON reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

CREATE INDEX idx_reviews_agent_id ON reviews(agent_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);

-- Unique constraint: one review per user per agent
CREATE UNIQUE INDEX idx_reviews_unique_user_agent ON reviews(user_id, agent_id);


-- ============================================================================
-- 4. PROPERTY INQUIRIES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS property_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  inquiry_type text NOT NULL DEFAULT 'message' CHECK (inquiry_type IN ('message', 'viewing', 'callback', 'offer')),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE property_inquiries ENABLE ROW LEVEL SECURITY;

-- Users can insert their own inquiries
CREATE POLICY "auth_insert_inquiries"
  ON property_inquiries FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can read inquiries they sent or received
CREATE POLICY "own_read_inquiries"
  ON property_inquiries FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = recipient_id);

-- Property owners can update inquiry status
CREATE POLICY "owner_update_inquiries"
  ON property_inquiries FOR UPDATE
  TO authenticated
  USING (auth.uid() = recipient_id)
  WITH CHECK (auth.uid() = recipient_id);

-- Users can delete their own inquiries
CREATE POLICY "own_delete_inquiries"
  ON property_inquiries FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_inquiries_property ON property_inquiries(property_id);
CREATE INDEX idx_inquiries_user ON property_inquiries(user_id);
CREATE INDEX idx_inquiries_recipient ON property_inquiries(recipient_id);
CREATE INDEX idx_inquiries_status ON property_inquiries(status);


-- ============================================================================
-- 5. UPDATED_AT AUTO-TRIGGERS
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Apply to all tables that have updated_at
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['profiles', 'properties', 'agents', 'developers', 'reviews', 'site_settings'] LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS set_updated_at ON %I; CREATE TRIGGER set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();',
      tbl, tbl
    );
  END LOOP;
END;
$$;


-- ============================================================================
-- 6. ADMIN RLS ENFORCEMENT
-- ============================================================================
-- The is_admin() function already exists from migration 20260821131057
-- Add admin override policies for sensitive operations

-- Admin can read ALL profiles (for admin panel)
DROP POLICY IF EXISTS "admin_read_all_profiles" ON profiles;
CREATE POLICY "admin_read_all_profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (public.is_admin() OR true);  -- profiles are already public read

-- Admin can update ANY profile (for suspension, role change, verification)
DROP POLICY IF EXISTS "admin_update_any_profile" ON profiles;
CREATE POLICY "admin_update_any_profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (public.is_admin() OR auth.uid() = id)
  WITH CHECK (public.is_admin() OR auth.uid() = id);

-- Admin can delete ANY property
DROP POLICY IF EXISTS "admin_delete_any_property" ON properties;
CREATE POLICY "admin_delete_any_property"
  ON properties FOR DELETE
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id);

-- Admin can update ANY property (verify, feature, etc.)
DROP POLICY IF EXISTS "admin_update_any_property" ON properties;
CREATE POLICY "admin_update_any_property"
  ON properties FOR UPDATE
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id)
  WITH CHECK (public.is_admin() OR auth.uid() = user_id);

-- Admin can read ALL documents
DROP POLICY IF EXISTS "admin_read_all_documents" ON documents;
CREATE POLICY "admin_read_all_documents"
  ON documents FOR SELECT
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id);

-- Admin can update ANY document (approve/reject)
DROP POLICY IF EXISTS "admin_update_any_document" ON documents;
CREATE POLICY "admin_update_any_document"
  ON documents FOR UPDATE
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id)
  WITH CHECK (public.is_admin() OR auth.uid() = user_id);

-- Admin can read ALL notifications
DROP POLICY IF EXISTS "admin_read_all_notifications" ON notifications;
CREATE POLICY "admin_read_all_notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id);

-- Admin can insert notifications for any user (for system notifications)
DROP POLICY IF EXISTS "admin_insert_any_notification" ON notifications;
CREATE POLICY "admin_insert_any_notification"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin() OR auth.uid() = user_id);

-- Admin can manage ALL messages
DROP POLICY IF EXISTS "admin_read_all_messages" ON messages;
CREATE POLICY "admin_read_all_messages"
  ON messages FOR SELECT
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id OR auth.uid() = recipient_id);

-- Admin can manage ALL appointments
DROP POLICY IF EXISTS "admin_read_all_appointments" ON appointments;
CREATE POLICY "admin_read_all_appointments"
  ON appointments FOR SELECT
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id);

-- Admin can manage ALL inquiries
DROP POLICY IF EXISTS "admin_read_all_inquiries" ON property_inquiries;
CREATE POLICY "admin_read_all_inquiries"
  ON property_inquiries FOR SELECT
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id OR auth.uid() = recipient_id);

-- Admin can manage ALL reviews
DROP POLICY IF EXISTS "admin_manage_all_reviews" ON reviews;
CREATE POLICY "admin_manage_all_reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id)
  WITH CHECK (public.is_admin() OR auth.uid() = user_id);

DROP POLICY IF EXISTS "admin_delete_all_reviews" ON reviews;
CREATE POLICY "admin_delete_all_reviews"
  ON reviews FOR DELETE
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id);

-- Admin can manage agents (for admin panel)
DROP POLICY IF EXISTS "admin_update_any_agent" ON agents;
CREATE POLICY "admin_update_any_agent"
  ON agents FOR UPDATE
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id)
  WITH CHECK (public.is_admin() OR auth.uid() = user_id);

DROP POLICY IF EXISTS "admin_delete_any_agent" ON agents;
CREATE POLICY "admin_delete_any_agent"
  ON agents FOR DELETE
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id);

-- Admin can manage developers
DROP POLICY IF EXISTS "admin_update_any_developer" ON developers;
CREATE POLICY "admin_update_any_developer"
  ON developers FOR UPDATE
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id)
  WITH CHECK (public.is_admin() OR auth.uid() = user_id);

DROP POLICY IF EXISTS "admin_delete_any_developer" ON developers;
CREATE POLICY "admin_delete_any_developer"
  ON developers FOR DELETE
  TO authenticated
  USING (public.is_admin() OR auth.uid() = user_id);


-- ============================================================================
-- 7. FIX TESTIMONIALS / FAQS RLS (Admin-Only Writes)
-- ============================================================================

-- Testimonials: tighten INSERT/UPDATE/DELETE to admin only
DROP POLICY IF EXISTS "insert_testimonials" ON testimonials;
CREATE POLICY "insert_testimonials"
  ON testimonials FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "update_testimonials" ON testimonials;
CREATE POLICY "update_testimonials"
  ON testimonials FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "delete_testimonials" ON testimonials;
CREATE POLICY "delete_testimonials"
  ON testimonials FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- FAQs: tighten INSERT/UPDATE/DELETE to admin only
DROP POLICY IF EXISTS "insert_faqs" ON faqs;
CREATE POLICY "insert_faqs"
  ON faqs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "update_faqs" ON faqs;
CREATE POLICY "update_faqs"
  ON faqs FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "delete_faqs" ON faqs;
CREATE POLICY "delete_faqs"
  ON faqs FOR DELETE
  TO authenticated
  USING (public.is_admin());


-- ============================================================================
-- 8. FIX NOTIFICATIONS INSERT FOR TRIGGERS
-- ============================================================================
-- The SECURITY DEFINER triggers already bypass RLS, but we need to ensure
-- the frontend createNotification function works too. The existing policy
-- requires auth.uid() = user_id, which is correct for frontend inserts.

-- Add a policy for system-triggered notifications (Edge Functions)
DROP POLICY IF EXISTS "system_insert_notifications" ON notifications;
CREATE POLICY "system_insert_notifications"
  ON notifications FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);  -- SECURITY DEFINER triggers bypass this anyway


-- ============================================================================
-- 9. ADD COUNTRY COLUMN TO PROPERTIES (for future multi-country support)
-- ============================================================================
ALTER TABLE properties ADD COLUMN IF NOT EXISTS country text DEFAULT 'Rwanda';
ALTER TABLE properties ADD COLUMN IF NOT EXISTS listing_type text DEFAULT 'standard' CHECK (listing_type IN ('standard', 'featured', 'premium'));


-- ============================================================================
-- 10. PROPERTY INQUIRY TRIGGER — Auto-notify property owner
-- ============================================================================
CREATE OR REPLACE FUNCTION on_property_inquiry_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_property record;
  v_sender_name text;
  v_preview text;
BEGIN
  SELECT user_id, title, slug INTO v_property
  FROM properties WHERE id = NEW.property_id;

  IF v_property IS NULL OR v_property.user_id = NEW.user_id THEN
    RETURN NEW;
  END IF;

  -- Update recipient_id if not set
  IF NEW.recipient_id IS NULL THEN
    NEW.recipient_id := v_property.user_id;
  END IF;

  SELECT full_name INTO v_sender_name
  FROM profiles WHERE id = NEW.user_id;

  v_preview := LEFT(NEW.message, 80);
  IF LENGTH(NEW.message) > 80 THEN
    v_preview := v_preview || '…';
  END IF;

  PERFORM create_notification_for_user(
    v_property.user_id,
    'message.new',
    'New inquiry for "' || v_property.title || '"',
    COALESCE(v_sender_name, 'Someone') || ': ' || v_preview,
    '/dashboard/messages'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_property_inquiry_insert ON property_inquiries;
CREATE TRIGGER on_property_inquiry_insert
  AFTER INSERT ON property_inquiries
  FOR EACH ROW
  EXECUTE FUNCTION on_property_inquiry_insert();


-- ============================================================================
-- DONE — Phase 1 Foundation
-- ============================================================================
