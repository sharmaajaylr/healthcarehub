import { api, APIError } from "encore.dev/api";
import { db } from "../db";
import { ProfessionalRow } from "./types";

interface DeleteProfessionalParams {
  id: string;
}

interface DeleteProfessionalResponse {
  success: boolean;
  message: string;
}

// Deletes a healthcare professional from the directory.
export const deleteProfessional = api<DeleteProfessionalParams, DeleteProfessionalResponse>(
  { expose: true, method: "DELETE", path: "/professionals/:id" },
  async ({ id }) => {
    const existing = await db.queryRow<ProfessionalRow>`
      SELECT id FROM professionals WHERE id = ${id}
    `;
    if (!existing) {
      throw APIError.notFound(`Professional with id "${id}" not found`);
    }
    await db.exec`DELETE FROM professionals WHERE id = ${id}`;
    return { success: true, message: "Professional deleted successfully" };
  }
);
