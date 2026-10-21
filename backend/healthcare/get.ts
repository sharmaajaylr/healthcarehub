import { api, APIError } from "encore.dev/api";
import { db } from "../db";
import { Professional, rowToProfessional, ProfessionalRow } from "./types";

interface GetProfessionalParams {
  id: string;
}

// Retrieves a single healthcare professional by their ID.
export const getProfessional = api<GetProfessionalParams, Professional>(
  { expose: true, method: "GET", path: "/professionals/:id" },
  async ({ id }) => {
    const row = await db.queryRow<ProfessionalRow>`
      SELECT * FROM professionals WHERE id = ${id}
    `;
    if (!row) {
      throw APIError.notFound(`Professional with id "${id}" not found`);
    }
    return rowToProfessional(row);
  }
);
