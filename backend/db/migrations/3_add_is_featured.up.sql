ALTER TABLE professionals
  ADD COLUMN is_featured BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE professionals SET is_featured = TRUE WHERE id = 'dr-sonu-raina-001';
