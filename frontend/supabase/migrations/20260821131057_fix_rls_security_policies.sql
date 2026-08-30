/*
# Fix RLS Security Policies — Phase 1

## Problem
Several INSERT policies are missing WITH CHECK clauses, allowing authenticated users
to insert rows with arbitrary user_id values (e.g., impersonating other users).
Admin-only tables (faqs, testimonials) allow any authenticated user to UPDATE/DELETE.
The profiles table has no DELETE policy and no INSERT WITH CHECK.

## Changes

### 1. properties — Add WITH CHECK to INSERT policy
- Ensures users can only insert properties they own.

### 2. favorites — Add WITH CHECK to INSERT policy
- Prevents creating favorites for other users.

### 3. messages — Add WITH CHECK to INSERT policy
- Ensures sender is always the authenticated user.

### 4. appointments — Add WITH CHECK to INSERT policy
- Prevents booking appointments under other users.

### 5. documents — Add WITH CHECK to INSERT policy
- Prevents uploading documents for other users.

### 6. notifications — Add WITH CHECK to INSERT policy
- Prevents creating notifications for other users.

### 7. message_replies — Add WITH CHECK to INSERT policy
- Ensures reply sender is the authenticated user.

### 8. profiles — Add WITH CHECK to INSERT, add DELETE policy
- Ensures users can only create their own profile.
- Allows users to delete their own profile.

### 9. faqs — Restrict INSERT/UPDATE/DELETE to admin role only
- Uses a security definer function to check admin role from profiles table.

### 10. testimonials — Restrict INSERT/UPDATE/DELETE to admin role only
- Same admin check as faqs.

### 11. property_images — Add WITH CHECK to INSERT policy
- Ensures images are only uploaded for properties owned by the authenticated user.

### 12. agents — Add WITH CHECK to INSERT policy
### 13. developers — Add WITH CHECK to INSERT policy
### 14. blog_posts — Add WITH CHECK to INSERT policy

## Security
- All INSERT policies now have WITH CHECK clauses enforcing ownership.
- Admin-only mutations restricted via is_admin() function.
- No SELECT policies changed — public read access preserved where intended.
*/

-- Helper function: check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- 1. properties: fix INSERT with CHECK
DROP POLICY IF EXISTS "insert_own_properties" ON properties;
CREATE POLICY "insert_own_properties" ON properties FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- 2. favorites: fix INSERT with CHECK
DROP POLICY IF EXISTS "insert_own_favorites" ON favorites;
CREATE POLICY "insert_own_favorites" ON favorites FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- 3. messages: fix INSERT with CHECK
DROP POLICY IF EXISTS "insert_own_messages" ON messages;
CREATE POLICY "insert_own_messages" ON messages FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- 4. appointments: fix INSERT with CHECK
DROP POLICY IF EXISTS "insert_own_appointments" ON appointments;
CREATE POLICY "insert_own_appointments" ON appointments FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- 5. documents: fix INSERT with CHECK
DROP POLICY IF EXISTS "insert_own_documents" ON documents;
CREATE POLICY "insert_own_documents" ON documents FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- 6. notifications: fix INSERT with CHECK
DROP POLICY IF EXISTS "insert_own_notifications" ON notifications;
CREATE POLICY "insert_own_notifications" ON notifications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- 7. message_replies: fix INSERT with CHECK
DROP POLICY IF EXISTS "insert_own_message_replies" ON message_replies;
CREATE POLICY "insert_own_message_replies" ON message_replies FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- 8. profiles: fix INSERT with CHECK, add DELETE
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- 9. faqs: restrict mutations to admin
DROP POLICY IF EXISTS "insert_faqs" ON faqs;
CREATE POLICY "insert_faqs" ON faqs FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "update_faqs" ON faqs;
CREATE POLICY "update_faqs" ON faqs FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "delete_faqs" ON faqs;
CREATE POLICY "delete_faqs" ON faqs FOR DELETE
  TO authenticated USING (public.is_admin());

-- 10. testimonials: restrict mutations to admin
DROP POLICY IF EXISTS "insert_testimonials" ON testimonials;
CREATE POLICY "insert_testimonials" ON testimonials FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "update_testimonials" ON testimonials;
CREATE POLICY "update_testimonials" ON testimonials FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "delete_testimonials" ON testimonials;
CREATE POLICY "delete_testimonials" ON testimonials FOR DELETE
  TO authenticated USING (public.is_admin());

-- 11. property_images: fix INSERT with CHECK
DROP POLICY IF EXISTS "insert_own_property_images" ON property_images;
CREATE POLICY "insert_own_property_images" ON property_images FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = property_images.property_id
      AND properties.user_id = auth.uid()
    )
  );

-- 12. agents: fix INSERT with CHECK
DROP POLICY IF EXISTS "insert_own_agents" ON agents;
CREATE POLICY "insert_own_agents" ON agents FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- 13. developers: fix INSERT with CHECK
DROP POLICY IF EXISTS "insert_own_developers" ON developers;
CREATE POLICY "insert_own_developers" ON developers FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- 14. blog_posts: fix INSERT with CHECK
DROP POLICY IF EXISTS "insert_own_blog_posts" ON blog_posts;
CREATE POLICY "insert_own_blog_posts" ON blog_posts FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
