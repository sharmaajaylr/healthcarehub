import { api, APIError, Query } from "encore.dev/api";
import { db } from "../db";
import { EarningRow, Earning, rowToEarning } from "./types";

interface GetEarningsParams {
  professionalId: Query<string>;
}

interface EarningsSummary {
  earnings: Earning[];
  totalGross: number;
  totalPlatformFee: number;
  totalDoctorPayout: number;
  settledPayout: number;
  pendingPayout: number;
}

export const getEarnings = api<GetEarningsParams, EarningsSummary>(
  { expose: true, method: "GET", path: "/platform/earnings" },
  async ({ professionalId }) => {
    if (!professionalId) throw APIError.invalidArgument("professionalId is required");

    const rows = await db.queryAll<EarningRow>`
      SELECT * FROM doctor_earnings WHERE professional_id = ${professionalId} ORDER BY created_at DESC
    `;

    const earnings: Earning[] = rows.map(rowToEarning);

    return {
      earnings,
      totalGross: earnings.reduce((s, e) => s + e.grossAmount, 0),
      totalPlatformFee: earnings.reduce((s, e) => s + e.platformFee, 0),
      totalDoctorPayout: earnings.reduce((s, e) => s + e.doctorPayout, 0),
      settledPayout: earnings.filter((e) => e.settled).reduce((s, e) => s + e.doctorPayout, 0),
      pendingPayout: earnings.filter((e) => !e.settled).reduce((s, e) => s + e.doctorPayout, 0),
    };
  }
);
