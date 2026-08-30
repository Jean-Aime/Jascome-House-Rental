/*
# Analytics & Inquiry Tracking Tables

## Changes
1. Create `property_analytics` table for tracking individual property view events.
   - Replaces the simple `views` counter with per-event tracking.
   - Allows charting views over time.

2. Create `inquiries` table for tracking contact requests / inquiries.
   - Links a user to a property with a message.
   - Tracks inquiry type (message, appointment_request, phone_call).

3. Add `verification_status` column to profiles table.
   - Tracks the user's identity verification state.
   - Values: 'unverified', 'pending', 'verified', 'rejected'.

4. Add `verification_submitted_at` column to profiles.
   - Timestamp of last verification submission.

5. Add `rejection_reason` column to profiles.
   - Reason if verification was rejected.

## Security
- RLS enabled on all new tables with ownership-based policies.
- property_analytics: users can insert views for any property (public tracking),
  but can only SELECT analytics for their own properties.
- inquiries: users can insert inquiries for any property, but can only SELECT
  inquiries they sent or that are for their properties.
- profiles columns: existing UPDATE policy already covers these new columns.
*/

-- 1. property_analytics table
CREATE TABLE IF NOT EXISTS property_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  event_type text NOT NULL DEFAULT 'view',
  visitor_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE property_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "insert_analytics" ON property_analytics FOR INSERT
  TO anon, authenticated WITH CHECK (true);

CREATE POLICY "select_own_analytics" ON property_analytics FOR SELECT
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = property_analytics.property_id
      AND properties.user_id = auth.uid()
    )
  );

CREATE POLICY "delete_own_analytics" ON property_analytics FOR DELETE
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = property_analytics.property_id
      AND properties.user_id = auth.uid()
    )
  );

CREATE INDEX idx_property_analytics_property_id ON property_analytics(property_id);
CREATE INDEX idx_property_analytics_created_at ON property_analytics(created_at);

-- 2. inquiries table
CREATE TABLE IF NOT EXISTS inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  type text NOT NULL DEFAULT 'message',
  message text,
  contact_phone text,
  contact_email text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "insert_own_inquiries" ON inquiries FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "select_own_inquiries" ON inquiries FOR SELECT
  TO authenticated USING (auth.uid() = user_id OR auth.uid() = recipient_id);

CREATE POLICY "update_own_inquiries" ON inquiries FOR UPDATE
  TO authenticated USING (auth.uid() = user_id OR auth.uid() = recipient_id)
  WITH CHECK (auth.uid() = user_id OR auth.uid() = recipient_id);

CREATE POLICY "delete_own_inquiries" ON inquiries FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX idx_inquiries_property_id ON inquiries(property_id);
CREATE INDEX idx_inquiries_user_id ON inquiries(user_id);
CREATE INDEX idx_inquiries_recipient_id ON inquiries(recipient_id);

-- 3. Add verification columns to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS verification_status text NOT NULL DEFAULT 'unverified';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS verification_submitted_at timestamptz;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS verification_rejection_reason text;

-- 4. Add unique constraint to prevent duplicate favorites
CREATE UNIQUE INDEX IF NOT EXISTS idx_favorites_user_property ON favorites(user_id, property_id);
