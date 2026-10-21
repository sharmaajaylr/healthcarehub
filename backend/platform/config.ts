import { api } from "encore.dev/api";
import { db } from "../db";

interface PlatformFeeConfig {
  platformFeePct: number;
  doctorPayoutPct: number;
  currency: string;
  minConsultationFee: number;
}

export const getConfig = api<void, PlatformFeeConfig>(
  { expose: true, method: "GET", path: "/platform/config" },
  async () => {
    const rows = await db.queryAll<{ key: string; value: string }>`
      SELECT key, value FROM platform_config
    `;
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

interface FeeBreakdownParams {
  consultationFee: number;
}

interface FeeBreakdown {
  gross: number;
  platformFee: number;
  doctorPayout: number;
  platformFeePct: number;
  doctorPayoutPct: number;
  currency: string;
}

export const getFeeBreakdown = api<FeeBreakdownParams, FeeBreakdown>(
  { expose: true, method: "GET", path: "/platform/fee-breakdown" },
  async ({ consultationFee }) => {
    const rows = await db.queryAll<{ key: string; value: string }>`
      SELECT key, value FROM platform_config
    `;
    const cfg: Record<string, string> = {};
    for (const r of rows) cfg[r.key] = r.value;

    const platformPct = parseFloat(cfg["platform_fee_pct"] ?? "30") / 100;
    const doctorPct = parseFloat(cfg["doctor_payout_pct"] ?? "70") / 100;

    return {
      gross: consultationFee,
      platformFee: Math.round(consultationFee * platformPct),
      doctorPayout: Math.round(consultationFee * doctorPct),
      platformFeePct: platformPct * 100,
      doctorPayoutPct: doctorPct * 100,
      currency: cfg["currency"] ?? "INR",
    };
  }
);
