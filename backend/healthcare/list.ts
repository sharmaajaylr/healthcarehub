import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { db } from "../db";
import { Professional, rowToProfessional, ProfessionalRow } from "./types";

interface ListProfessionalsParams {
  specialty?: Query<string>;
  location?: Query<string>;
  search?: Query<string>;
}

interface ListProfessionalsResponse {
  professionals: Professional[];
}

// Lists all healthcare professionals, with optional filtering by specialty, location, or name search.
export const listProfessionals = api<ListProfessionalsParams, ListProfessionalsResponse>(
  { expose: true, method: "GET", path: "/professionals" },
  async (params) => {
    let query = "SELECT * FROM professionals WHERE 1=1";
    const args: (string | number)[] = [];
    let idx = 1;

    if (params.specialty) {
      query += ` AND LOWER(specialty) = LOWER($${idx++})`;
      args.push(params.specialty);
    }
    if (params.location) {
      query += ` AND LOWER(location) LIKE LOWER($${idx++})`;
      args.push(`%${params.location}%`);
    }
    if (params.search) {
      query += ` AND LOWER(name) LIKE LOWER($${idx++})`;
      args.push(`%${params.search}%`);
    }

    query += " ORDER BY created_at ASC";

    const rows = await db.rawQueryAll<ProfessionalRow>(query, ...args);
    return { professionals: rows.map(rowToProfessional) };
  }
);
