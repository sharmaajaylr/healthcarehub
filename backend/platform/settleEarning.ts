import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { EarningRow, Earning, rowToEarning } from "./types";

interface SettleEarningParams {
  id: string;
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

    return rowToEarning(row);
  }
);
