import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { Professional, ProfessionalRow, rowToProfessional } from "./types";

interface SetFeaturedParams {
  id: string;
  isFeatured: boolean;
}

export const setFeatured = api<SetFeaturedParams, Professional>(
  { expose: true, auth: true, method: "PATCH", path: "/professionals/:id/featured" },
  async ({ id, isFeatured }) => {
    const authData = getAuthData()!;
    if (authData.role !== "admin") throw APIError.permissionDenied("admin access required");

    const row = await db.queryRow<ProfessionalRow>`
      UPDATE professionals SET is_featured = ${isFeatured} WHERE id = ${id} RETURNING *
    `;
    if (!row) throw APIError.notFound(`Professional "${id}" not found`);
    return rowToProfessional(row);
  }
);
