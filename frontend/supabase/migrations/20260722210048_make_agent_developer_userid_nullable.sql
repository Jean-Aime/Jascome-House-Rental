/*
# Make user_id nullable on agents and developers for seeding

1. Modified Tables
- `agents`: user_id column changed from NOT NULL to nullable (public directory data, not strictly user-owned)
- `developers`: user_id column changed from NOT NULL to nullable (same reason)

2. Security
- No RLS policy changes. SELECT remains public. INSERT/UPDATE/DELETE still check auth.uid() = user_id when user_id is present.
*/

ALTER TABLE agents ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE developers ALTER COLUMN user_id DROP NOT NULL;
