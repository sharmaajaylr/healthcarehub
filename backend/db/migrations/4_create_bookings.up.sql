CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  professional_id TEXT NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  patient_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  consultation_mode TEXT NOT NULL,
  requested_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
