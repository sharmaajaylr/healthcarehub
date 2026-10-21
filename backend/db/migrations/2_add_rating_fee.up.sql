ALTER TABLE professionals
  ADD COLUMN rating DOUBLE PRECISION NOT NULL DEFAULT 4.5,
  ADD COLUMN review_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN consultation_fee INTEGER NOT NULL DEFAULT 500,
  ADD COLUMN consultation_modes TEXT NOT NULL DEFAULT '["online","in-clinic"]';

UPDATE professionals SET rating = 4.9, review_count = 1240, consultation_fee = 0    WHERE id = 'dr-sonu-raina-001';
UPDATE professionals SET rating = 4.8, review_count = 892,  consultation_fee = 800  WHERE id = 'dr-arjun-mehta-002';
UPDATE professionals SET rating = 4.7, review_count = 634,  consultation_fee = 700  WHERE id = 'dr-priya-sharma-003';
UPDATE professionals SET rating = 4.6, review_count = 511,  consultation_fee = 600  WHERE id = 'dr-rahul-verma-004';
UPDATE professionals SET rating = 4.8, review_count = 743,  consultation_fee = 550  WHERE id = 'dr-ananya-iyer-005';
UPDATE professionals SET rating = 4.7, review_count = 678,  consultation_fee = 650  WHERE id = 'dr-vikram-nair-006';
UPDATE professionals SET rating = 4.6, review_count = 589,  consultation_fee = 750  WHERE id = 'dr-kavitha-reddy-007';
UPDATE professionals SET rating = 4.5, review_count = 423,  consultation_fee = 500  WHERE id = 'dr-suresh-patel-008';
