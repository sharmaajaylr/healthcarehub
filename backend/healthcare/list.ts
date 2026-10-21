import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { db } from "../db";
import { Professional, rowToProfessional, ProfessionalRow } from "./types";

interface ListProfessionalsParams {
  specialty?: Query<string>;
  location?: Query<string>;
  search?: Query<string>;
  availability?: Query<string>;
  tag?: Query<string>;
  limit?: Query<number>;
  offset?: Query<number>;
}

interface ListProfessionalsResponse {
  professionals: Professional[];
  total: number;
}

export const listProfessionals = api<ListProfessionalsParams, ListProfessionalsResponse>(
  { expose: true, method: "GET", path: "/professionals" },
  async (params) => {
    const specialty = params.specialty ?? null;
    const location = params.location ? `%${params.location}%` : null;
    const search = params.search ? `%${params.search}%` : null;
    const availability = params.availability ?? null;
    const tag = params.tag ? `%${params.tag}%` : null;
    const limit = params.limit ?? 100;
    const offset = params.offset ?? 0;

    const countRow = await db.queryRow<{ count: string }>`
      SELECT COUNT(*) as count FROM professionals
      WHERE
        (${specialty}::text IS NULL OR LOWER(specialty) = LOWER(${specialty}::text))
        AND (${location}::text IS NULL OR LOWER(location) LIKE LOWER(${location}::text))
        AND (${search}::text IS NULL OR LOWER(name) LIKE LOWER(${search}::text))
        AND (${availability}::text IS NULL OR LOWER(availability) = LOWER(${availability}::text))
        AND (${tag}::text IS NULL OR LOWER(tags) LIKE LOWER(${tag}::text))
    `;

    const rows = await db.query<ProfessionalRow>`
      SELECT * FROM professionals
      WHERE
        (${specialty}::text IS NULL OR LOWER(specialty) = LOWER(${specialty}::text))
        AND (${location}::text IS NULL OR LOWER(location) LIKE LOWER(${location}::text))
        AND (${search}::text IS NULL OR LOWER(name) LIKE LOWER(${search}::text))
        AND (${availability}::text IS NULL OR LOWER(availability) = LOWER(${availability}::text))
        AND (${tag}::text IS NULL OR LOWER(tags) LIKE LOWER(${tag}::text))
      ORDER BY is_featured DESC, created_at ASC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const professionals: Professional[] = [];
    for await (const row of rows) {
      professionals.push(rowToProfessional(row));
    }

    return {
      professionals,
      total: parseInt(countRow?.count ?? "0", 10),
    };
  }
);
