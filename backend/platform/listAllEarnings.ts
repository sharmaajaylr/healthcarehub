import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { EarningRow, Earning, rowToEarning } from "./types";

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

    const earnings: Earning[] = rows.map(rowToEarning);

    return {
      earnings,
      totalGross: earnings.reduce((s, e) => s + e.grossAmount, 0),
      totalPlatformFee: earnings.reduce((s, e) => s + e.platformFee, 0),
      totalDoctorPayout: earnings.reduce((s, e) => s + e.doctorPayout, 0),
    };
  }
);
