/*
# Make properties.user_id nullable for seeding

1. Modified Tables
- `properties`: user_id column changed from NOT NULL to nullable (admin-seeded directory data)
2. Security
- No RLS changes. INSERT/UPDATE/DELETE still check auth.uid() = user_id when present.
*/

ALTER TABLE properties ALTER COLUMN user_id DROP NOT NULL;
