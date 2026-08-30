/*
# Add rejection_reason to documents table

## Changes
1. Add `rejection_reason` column (text, nullable) to `documents` table.
   - Used when a document verification is rejected by admin.
   - NULL when document is pending or approved.

## Security
- No RLS policy changes needed — existing policies already cover the table.
*/

ALTER TABLE documents ADD COLUMN IF NOT EXISTS rejection_reason text;
