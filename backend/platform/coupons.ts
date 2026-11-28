import { api, APIError, Query } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";

interface CouponRow {
  code: string;
  discount_pct: number;
  max_uses: number;
  used_count: number;
  expires_at: Date | null;
  is_active: boolean;
  created_at: Date;
}

export interface Coupon {
  code: string;
  discountPct: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

function rowToCoupon(row: CouponRow): Coupon {
  return {
    code: row.code,
    discountPct: row.discount_pct,
    maxUses: row.max_uses,
    usedCount: row.used_count,
    expiresAt: row.expires_at ? row.expires_at.toISOString() : null,
    isActive: row.is_active,
    createdAt: row.created_at.toISOString(),
  };
}

interface CreateCouponParams {
  code: string;
  discountPct: number;
  maxUses?: number;
  expiresAt?: string;
}

export const createCoupon = api<CreateCouponParams, Coupon>(
  { expose: true, auth: true, method: "POST", path: "/platform/coupons" },
  async ({ code, discountPct, maxUses, expiresAt }) => {
    const authData = getAuthData()!;
    if (authData.role !== "admin") throw APIError.permissionDenied("admin access required");

    if (!code.trim()) throw APIError.invalidArgument("code must not be empty");
    if (discountPct <= 0 || discountPct > 100)
      throw APIError.invalidArgument("discountPct must be between 1 and 100");

    const expiresAtDate = expiresAt ? new Date(expiresAt) : null;
    const maxUsesVal = maxUses ?? 0;

    const row = await db.queryRow<CouponRow>`
      INSERT INTO coupons (code, discount_pct, max_uses, expires_at)
      VALUES (${code.trim().toUpperCase()}, ${discountPct}, ${maxUsesVal}, ${expiresAtDate})
      RETURNING *
    `;
    return rowToCoupon(row!);
  }
);

interface ListCouponsResponse {
  coupons: Coupon[];
}

export const listCoupons = api<void, ListCouponsResponse>(
  { expose: true, auth: true, method: "GET", path: "/platform/coupons" },
  async () => {
    const authData = getAuthData()!;
    if (authData.role !== "admin") throw APIError.permissionDenied("admin access required");

    const rows = await db.queryAll<CouponRow>`
      SELECT * FROM coupons ORDER BY created_at DESC
    `;
    return { coupons: rows.map(rowToCoupon) };
  }
);

interface ToggleCouponParams {
  code: string;
}

export const toggleCoupon = api<ToggleCouponParams, Coupon>(
  { expose: true, auth: true, method: "PATCH", path: "/platform/coupons/:code" },
  async ({ code }) => {
    const authData = getAuthData()!;
    if (authData.role !== "admin") throw APIError.permissionDenied("admin access required");

    const row = await db.queryRow<CouponRow>`
      UPDATE coupons SET is_active = NOT is_active WHERE code = ${code.toUpperCase()} RETURNING *
    `;
    if (!row) throw APIError.notFound(`Coupon "${code}" not found`);

    return rowToCoupon(row);
  }
);

interface ValidateCouponParams {
  code: Query<string>;
}

interface ValidateCouponResponse {
  valid: boolean;
  discountPct: number;
  message?: string;
}

export const validateCoupon = api<ValidateCouponParams, ValidateCouponResponse>(
  { expose: true, method: "GET", path: "/platform/coupons/validate" },
  async ({ code }) => {
    if (!code?.trim()) throw APIError.invalidArgument("code is required");

    const row = await db.queryRow<CouponRow>`
      SELECT * FROM coupons WHERE code = ${code.trim().toUpperCase()}
    `;

    if (!row) return { valid: false, discountPct: 0, message: "Coupon not found" };
    if (!row.is_active) return { valid: false, discountPct: 0, message: "Coupon is inactive" };
    if (row.expires_at && row.expires_at < new Date())
      return { valid: false, discountPct: 0, message: "Coupon has expired" };
    if (row.max_uses > 0 && row.used_count >= row.max_uses)
      return { valid: false, discountPct: 0, message: "Coupon usage limit reached" };

    return { valid: true, discountPct: row.discount_pct };
  }
);
