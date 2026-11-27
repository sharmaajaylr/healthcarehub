ALTER TABLE professionals
  ADD COLUMN user_id TEXT REFERENCES users(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX professionals_user_id_idx ON professionals(user_id) WHERE user_id IS NOT NULL;
