/*
# Add increment_property_views RPC function

## Changes
1. Create a SECURITY DEFINER function to atomically increment the views column.
   - Callable by any authenticated/anon user (for public view tracking).
*/

CREATE OR REPLACE FUNCTION increment_property_views(property_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE properties SET views = views + 1 WHERE id = property_id;
END;
$$;

GRANT EXECUTE ON FUNCTION increment_property_views TO anon, authenticated;
