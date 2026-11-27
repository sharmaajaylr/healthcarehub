CREATE TABLE coupons (
  code TEXT PRIMARY KEY,
  discount_pct DOUBLE PRECISION NOT NULL CHECK (discount_pct > 0 AND discount_pct <= 100),
  max_uses INTEGER NOT NULL DEFAULT 0,
  used_count INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
