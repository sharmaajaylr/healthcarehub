import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { db } from "../db";
import { Professional, rowToProfessional, ProfessionalRow } from "./types";

type SortBy = "rating" | "experience" | "fee_asc" | "fee_desc";
const VALID_SORT: SortBy[] = ["rating", "experience", "fee_asc", "fee_desc"];

interface ListProfessionalsParams {
  specialty?: Query<string>;
  location?: Query<string>;
  search?: Query<string>;
  availability?: Query<string>;
  tag?: Query<string>;
  sortBy?: Query<string>;
  limit?: Query<number>;
  offset?: Query<number>;
  minFee?: Query<number>;
  maxFee?: Query<number>;
  consultationMode?: Query<string>;
  language?: Query<string>;
}

interface ListProfessionalsResponse {
  professionals: Professional[];
  total: number;
}

function buildOrderClause(sortBy: string | undefined): string {
  switch (sortBy) {
    case "rating": return "rating DESC, is_featured DESC";
    case "experience": return "years_of_experience DESC, is_featured DESC";
    case "fee_asc": return "consultation_fee ASC, is_featured DESC";
    case "fee_desc": return "consultation_fee DESC, is_featured DESC";
    default: return "is_featured DESC, created_at ASC";
  }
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
    const minFee = params.minFee ?? null;
    const maxFee = params.maxFee ?? null;
    const consultationMode = params.consultationMode ?? null;
    const language = params.language ?? null;

    if (params.sortBy !== undefined && !(VALID_SORT as string[]).includes(params.sortBy)) {
      throw APIError.invalidArgument(`sortBy must be one of: ${VALID_SORT.join(", ")}`);
    }

    const orderClause = buildOrderClause(params.sortBy);

    const rows = await db.rawQueryAll<ProfessionalRow>(
      `WITH filtered AS (
        SELECT * FROM professionals
        WHERE
          ($1::text IS NULL OR LOWER(specialty) = LOWER($1::text))
          AND ($2::text IS NULL OR LOWER(location) LIKE LOWER($2::text))
          AND ($3::text IS NULL OR LOWER(name) LIKE LOWER($3::text))
          AND ($4::text IS NULL OR LOWER(availability) = LOWER($4::text))
          AND ($5::text IS NULL OR LOWER(tags) LIKE LOWER($5::text))
          AND ($8::numeric IS NULL OR consultation_fee >= $8::numeric)
          AND ($9::numeric IS NULL OR consultation_fee <= $9::numeric)
          AND ($10::text IS NULL OR consultation_modes::jsonb @> to_jsonb($10::text))
          AND ($11::text IS NULL OR languages::jsonb @> to_jsonb($11::text))
      )
      SELECT * FROM filtered
      ORDER BY ${orderClause}
      LIMIT $6 OFFSET $7`,
      specialty,
      location,
      search,
      availability,
      tag,
      limit,
      offset,
      minFee,
      maxFee,
      consultationMode,
      language
    );

    const countRow = await db.rawQueryAll<{ count: string }>(
      `SELECT COUNT(*) as count FROM professionals
        WHERE
          ($1::text IS NULL OR LOWER(specialty) = LOWER($1::text))
          AND ($2::text IS NULL OR LOWER(location) LIKE LOWER($2::text))
          AND ($3::text IS NULL OR LOWER(name) LIKE LOWER($3::text))
          AND ($4::text IS NULL OR LOWER(availability) = LOWER($4::text))
          AND ($5::text IS NULL OR LOWER(tags) LIKE LOWER($5::text))
          AND ($6::numeric IS NULL OR consultation_fee >= $6::numeric)
          AND ($7::numeric IS NULL OR consultation_fee <= $7::numeric)
          AND ($8::text IS NULL OR consultation_modes::jsonb @> to_jsonb($8::text))
          AND ($9::text IS NULL OR languages::jsonb @> to_jsonb($9::text))`,
      specialty,
      location,
      search,
      availability,
      tag,
      minFee,
      maxFee,
      consultationMode,
      language
    );

    return {
      professionals: rows.map(rowToProfessional),
      total: parseInt(countRow[0]?.count ?? "0", 10),
    };
  }
);
