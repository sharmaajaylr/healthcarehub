ALTER TABLE professionals ADD COLUMN IF NOT EXISTS search_vector tsvector;

UPDATE professionals SET search_vector = to_tsvector('english',
  coalesce(name, '') || ' ' ||
  coalesce(specialty, '') || ' ' ||
  coalesce(bio, '') || ' ' ||
  coalesce(tags, '') || ' ' ||
  coalesce(title, '')
);

CREATE INDEX IF NOT EXISTS idx_professionals_search_vector ON professionals USING GIN(search_vector);

CREATE OR REPLACE FUNCTION professionals_search_vector_update() RETURNS trigger AS $$
BEGIN
  NEW.search_vector := to_tsvector('english',
    coalesce(NEW.name, '') || ' ' ||
    coalesce(NEW.specialty, '') || ' ' ||
    coalesce(NEW.bio, '') || ' ' ||
    coalesce(NEW.tags, '') || ' ' ||
    coalesce(NEW.title, '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS professionals_search_vector_trigger ON professionals;

CREATE TRIGGER professionals_search_vector_trigger
  BEFORE INSERT OR UPDATE ON professionals
  FOR EACH ROW EXECUTE FUNCTION professionals_search_vector_update();
