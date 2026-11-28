CREATE TABLE booking_messages (
  id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL,
  sender_role TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX booking_messages_booking_id_idx ON booking_messages(booking_id);
CREATE INDEX booking_messages_created_at_idx ON booking_messages(booking_id, created_at ASC);
