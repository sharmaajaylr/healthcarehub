import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { Professional, ProfessionalRow, rowToProfessional } from "./types";

export const getMyProfessionalProfile = api<void, Professional>(
  { expose: true, auth: true, method: "GET", path: "/professionals/me" },
  async () => {
    const authData = getAuthData()!;
    const row = await db.queryRow<ProfessionalRow>`
      SELECT * FROM professionals WHERE user_id = ${authData.userID}
    `;
    if (!row) throw APIError.notFound("no professional profile linked to your account");
    return rowToProfessional(row);
  }
);
