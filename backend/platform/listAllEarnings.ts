import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";

interface EarningRow {
  id: string;
  professional_id: string;
  booking_id: string;
  gross_amount: number;
  platform_fee: number;
  doctor_payout: number;
  settled: boolean;
  created_at: Date;
  professional_name: string;
}

interface Earning {
  id: string;
  professionalId: string;
  professionalName: string;
  bookingId: string;
  grossAmount: number;
  platformFee: number;
  doctorPayout: number;
  settled: boolean;
  createdAt: string;
}

interface ListAllEarningsResponse {
  earnings: Earning[];
  totalGross: number;
  totalPlatformFee: number;
  totalDoctorPayout: number;
}

export const listAllEarnings = api<void, ListAllEarningsResponse>(
  { expose: true, auth: true, method: "GET", path: "/platform/earnings/all" },
  async () => {
    const authData = getAuthData()!;
    if (authData.role !== "admin") throw APIError.permissionDenied("admin access required");

    const rows = await db.queryAll<EarningRow>`
      SELECT de.*, p.name AS professional_name
      FROM doctor_earnings de
      JOIN professionals p ON de.professional_id = p.id
      ORDER BY de.created_at DESC
    `;

    const earnings: Earning[] = rows.map((r) => ({
      id: r.id,
      professionalId: r.professional_id,
      professionalName: r.professional_name,
      bookingId: r.booking_id,
      grossAmount: r.gross_amount,
      platformFee: r.platform_fee,
      doctorPayout: r.doctor_payout,
      settled: r.settled,
      createdAt: r.created_at.toISOString(),
    }));

    return {
      earnings,
      totalGross: earnings.reduce((s, e) => s + e.grossAmount, 0),
      totalPlatformFee: earnings.reduce((s, e) => s + e.platformFee, 0),
      totalDoctorPayout: earnings.reduce((s, e) => s + e.doctorPayout, 0),
    };
  }
);
