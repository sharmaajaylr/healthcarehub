import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";

interface SettleEarningParams {
  id: string;
}

interface Earning {
  id: string;
  professionalId: string;
  bookingId: string;
  grossAmount: number;
  platformFee: number;
  doctorPayout: number;
  settled: boolean;
  createdAt: string;
}

interface EarningRow {
  id: string;
  professional_id: string;
  booking_id: string;
  gross_amount: number;
  platform_fee: number;
  doctor_payout: number;
  settled: boolean;
  created_at: Date;
}

export const settleEarning = api<SettleEarningParams, Earning>(
  { expose: true, auth: true, method: "POST", path: "/platform/earnings/:id/settle" },
  async ({ id }) => {
    const authData = getAuthData()!;
    if (authData.role !== "admin") throw APIError.permissionDenied("admin access required");

    const row = await db.queryRow<EarningRow>`
      UPDATE doctor_earnings SET settled = TRUE WHERE id = ${id} RETURNING *
    `;
    if (!row) throw APIError.notFound(`Earning "${id}" not found`);

    return {
      id: row.id,
      professionalId: row.professional_id,
      bookingId: row.booking_id,
      grossAmount: row.gross_amount,
      platformFee: row.platform_fee,
      doctorPayout: row.doctor_payout,
      settled: row.settled,
      createdAt: row.created_at.toISOString(),
    };
  }
);
