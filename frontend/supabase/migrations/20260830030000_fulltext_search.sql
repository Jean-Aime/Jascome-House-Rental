/*
  Full-text search indexes using PostgreSQL tsvector.
  Replaces slow LIKE/ilike queries with fast indexed search.
*/

-- ============================================================================
-- 1. PROPERTIES: Full-text search on title, description, sector, district
-- ============================================================================

-- Add tsvector column
ALTER TABLE properties
  ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Populate search vector
UPDATE properties SET search_vector =
  setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(sector, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(district, '')), 'B') ||
  setweight(to_tsvector('english', coalesce(description, '')), 'C');

-- Create GIN index for fast search
CREATE INDEX IF NOT EXISTS idx_properties_search ON properties USING GIN(search_vector);

-- Auto-update search vector on insert/update
CREATE OR REPLACE FUNCTION update_properties_search_vector()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.sector, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.district, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(NEW.description, '')), 'C');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tsvector_update ON properties;
CREATE TRIGGER tsvector_update
  BEFORE INSERT OR UPDATE OF title, sector, district, description
  ON properties
  FOR EACH ROW
  EXECUTE FUNCTION update_properties_search_vector();


-- ============================================================================
-- 2. AGENTS: Full-text search on name, agency, bio
-- ============================================================================

ALTER TABLE agents
  ADD COLUMN IF NOT EXISTS search_vector tsvector;

UPDATE agents SET search_vector =
  setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(agency, '')), 'B') ||
  setweight(to_tsvector('english', coalesce(bio, '')), 'C');

CREATE INDEX IF NOT EXISTS idx_agents_search ON agents USING GIN(search_vector);

CREATE OR REPLACE FUNCTION update_agents_search_vector()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', coalesce(NEW.name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.agency, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(NEW.bio, '')), 'C');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tsvector_update ON agents;
CREATE TRIGGER tsvector_update
  BEFORE INSERT OR UPDATE OF name, agency, bio
  ON agents
  FOR EACH ROW
  EXECUTE FUNCTION update_agents_search_vector();


-- ============================================================================
-- 3. BLOG POSTS: Full-text search on title, excerpt, content
-- ============================================================================

ALTER TABLE blog_posts
  ADD COLUMN IF NOT EXISTS search_vector tsvector;

UPDATE blog_posts SET search_vector =
  setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(excerpt, '')), 'B') ||
  setweight(to_tsvector('english', coalesce(content, '')), 'C');

CREATE INDEX IF NOT EXISTS idx_blog_search ON blog_posts USING GIN(search_vector);

CREATE OR REPLACE FUNCTION update_blog_search_vector()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.excerpt, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(NEW.content, '')), 'C');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tsvector_update ON blog_posts;
CREATE TRIGGER tsvector_update
  BEFORE INSERT OR UPDATE OF title, excerpt, content
  ON blog_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_blog_search_vector();


-- ============================================================================
-- 4. Search RPC functions (callable from frontend)
-- ============================================================================

-- Property search function
CREATE OR REPLACE FUNCTION search_properties(
  p_query text,
  p_limit int DEFAULT 20,
  p_offset int DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  title text,
  slug text,
  description text,
  price numeric,
  currency text,
  type text,
  status text,
  district text,
  sector text,
  bedrooms int,
  bathrooms int,
  area_sqm numeric,
  images jsonb,
  verified boolean,
  featured boolean,
  views int,
  rank real
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    p.id, p.title, p.slug, p.description, p.price, p.currency,
    p.type, p.status, p.district, p.sector,
    p.bedrooms, p.bathrooms, p.area_sqm, p.images,
    p.verified, p.featured, p.views,
    ts_rank_cd(p.search_vector, plainto_tsquery('english', p_query)) AS rank
  FROM properties p
  WHERE p.search_vector @@ plainto_tsquery('english', p_query)
  ORDER BY rank DESC, p.created_at DESC
  LIMIT p_limit OFFSET p_offset;
$$;

GRANT EXECUTE ON FUNCTION search_properties TO anon, authenticated;

-- Agent search function
CREATE OR REPLACE FUNCTION search_agents(
  p_query text,
  p_limit int DEFAULT 20,
  p_offset int DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  name text,
  email text,
  phone text,
  agency text,
  bio text,
  avatar_url text,
  verified boolean,
  rating numeric,
  reviews_count int,
  rank real
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    a.id, a.name, a.email, a.phone, a.agency, a.bio,
    a.avatar_url, a.verified, a.rating, a.reviews_count,
    ts_rank_cd(a.search_vector, plainto_tsquery('english', p_query)) AS rank
  FROM agents a
  WHERE a.search_vector @@ plainto_tsquery('english', p_query)
  ORDER BY rank DESC, a.rating DESC
  LIMIT p_limit OFFSET p_offset;
$$;

GRANT EXECUTE ON FUNCTION search_agents TO anon, authenticated;

-- Blog search function
CREATE OR REPLACE FUNCTION search_blog_posts(
  p_query text,
  p_limit int DEFAULT 20,
  p_offset int DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  title text,
  slug text,
  excerpt text,
  image_url text,
  published_at timestamptz,
  rank real
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    bp.id, bp.title, bp.slug, bp.excerpt, bp.image_url,
    bp.published_at,
    ts_rank_cd(bp.search_vector, plainto_tsquery('english', p_query)) AS rank
  FROM blog_posts bp
  WHERE bp.search_vector @@ plainto_tsquery('english', p_query)
    AND bp.status = 'published'
  ORDER BY rank DESC, bp.published_at DESC
  LIMIT p_limit OFFSET p_offset;
$$;

GRANT EXECUTE ON FUNCTION search_blog_posts TO anon, authenticated;
