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

export const exportEarnings = api.raw(
  { expose: true, auth: true, method: "GET", path: "/platform/earnings/export" },
  async (req, resp) => {
    const authData = getAuthData()!;
    if (authData.role !== "admin") {
      resp.writeHead(403, { "Content-Type": "application/json" });
      resp.end(JSON.stringify({ error: "admin access required" }));
      return;
    }

    const rows = await db.queryAll<EarningRow>`
      SELECT de.*, p.name AS professional_name
      FROM doctor_earnings de
      JOIN professionals p ON de.professional_id = p.id
      ORDER BY de.created_at DESC
    `;

    const csvLines: string[] = [
      "id,professional_id,professional_name,booking_id,gross_amount,platform_fee,doctor_payout,settled,created_at",
    ];
    for (const r of rows) {
      csvLines.push(
        [
          r.id,
          r.professional_id,
          `"${r.professional_name.replace(/"/g, '""')}"`,
          r.booking_id,
          r.gross_amount,
          r.platform_fee,
          r.doctor_payout,
          r.settled,
          r.created_at.toISOString(),
        ].join(",")
      );
    }

    const csv = csvLines.join("\n");
    resp.writeHead(200, {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="earnings-${new Date().toISOString().slice(0, 10)}.csv"`,
    });
    resp.end(csv);
  }
);
