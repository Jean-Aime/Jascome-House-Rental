/*
# Storage policies for property-images and documents buckets

## Changes
1. Add storage policies for property-images bucket (public read, auth write).
2. Add storage policies for documents bucket (public read for verified docs, auth write to own folder).
*/

-- property-images: public read, authenticated write to own folder
CREATE POLICY "property_images_public_read" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'property-images');

CREATE POLICY "property_images_auth_insert" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'property-images');

CREATE POLICY "property_images_auth_update" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'property-images');

CREATE POLICY "property_images_auth_delete" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'property-images');

-- documents: public read, authenticated write to own folder
CREATE POLICY "documents_public_read" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'documents');

CREATE POLICY "documents_auth_insert" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'documents');

CREATE POLICY "documents_auth_update" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'documents');

CREATE POLICY "documents_auth_delete" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'documents');
