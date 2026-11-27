import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";

interface UpdateConfigParams {
  platformFeePct?: number;
  doctorPayoutPct?: number;
  currency?: string;
  minConsultationFee?: number;
}

interface PlatformFeeConfig {
  platformFeePct: number;
  doctorPayoutPct: number;
  currency: string;
  minConsultationFee: number;
}

export const updateConfig = api<UpdateConfigParams, PlatformFeeConfig>(
  { expose: true, auth: true, method: "PATCH", path: "/platform/config" },
  async (params) => {
    const authData = getAuthData()!;
    if (authData.role !== "admin") throw APIError.permissionDenied("admin access required");

    const updates: { key: string; value: string }[] = [];
    if (params.platformFeePct !== undefined) {
      if (params.platformFeePct < 0 || params.platformFeePct > 100)
        throw APIError.invalidArgument("platformFeePct must be 0–100");
      updates.push({ key: "platform_fee_pct", value: String(params.platformFeePct) });
    }
    if (params.doctorPayoutPct !== undefined) {
      if (params.doctorPayoutPct < 0 || params.doctorPayoutPct > 100)
        throw APIError.invalidArgument("doctorPayoutPct must be 0–100");
      updates.push({ key: "doctor_payout_pct", value: String(params.doctorPayoutPct) });
    }
    if (params.currency !== undefined) {
      updates.push({ key: "currency", value: params.currency });
    }
    if (params.minConsultationFee !== undefined) {
      if (params.minConsultationFee < 0)
        throw APIError.invalidArgument("minConsultationFee must be non-negative");
      updates.push({ key: "min_consultation_fee", value: String(params.minConsultationFee) });
    }

    for (const { key, value } of updates) {
      await db.exec`
        INSERT INTO platform_config (key, value, updated_at) VALUES (${key}, ${value}, NOW())
        ON CONFLICT (key) DO UPDATE SET value = ${value}, updated_at = NOW()
      `;
    }

    const rows = await db.queryAll<{ key: string; value: string }>`SELECT key, value FROM platform_config`;
    const cfg: Record<string, string> = {};
    for (const r of rows) cfg[r.key] = r.value;

    return {
      platformFeePct: parseFloat(cfg["platform_fee_pct"] ?? "30"),
      doctorPayoutPct: parseFloat(cfg["doctor_payout_pct"] ?? "70"),
      currency: cfg["currency"] ?? "INR",
      minConsultationFee: parseFloat(cfg["min_consultation_fee"] ?? "0"),
    };
  }
);
