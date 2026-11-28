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

const ORDER_CLAUSES: Record<string, string> = {
  rating: "rating DESC, is_featured DESC",
  experience: "years_of_experience DESC, is_featured DESC",
  fee_asc: "consultation_fee ASC, is_featured DESC",
  fee_desc: "consultation_fee DESC, is_featured DESC",
};
const DEFAULT_ORDER = "is_featured DESC, created_at ASC";
const FTS_ORDER = "ts_rank(search_vector, tsq) DESC, is_featured DESC, rating DESC";

function buildOrderClause(sortBy: string | undefined, hasFts: boolean): string {
  if (hasFts && !sortBy) return FTS_ORDER;
  if (sortBy !== undefined && !Object.prototype.hasOwnProperty.call(ORDER_CLAUSES, sortBy)) {
    return DEFAULT_ORDER;
  }
  return sortBy ? ORDER_CLAUSES[sortBy] : DEFAULT_ORDER;
}

export const listProfessionals = api<ListProfessionalsParams, ListProfessionalsResponse>(
  { expose: true, method: "GET", path: "/professionals" },
  async (params) => {
    const specialty = params.specialty ?? null;
    const location = params.location ? `%${params.location}%` : null;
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

    const searchTerm = params.search?.trim() ?? null;
    const hasFts = !!searchTerm;
    const orderClause = buildOrderClause(params.sortBy, hasFts);

    const tsQuery = hasFts
      ? searchTerm!.split(/\s+/).filter(Boolean).map((w) => w + ":*").join(" & ")
      : null;

    const likeTerm = hasFts ? `%${searchTerm}%` : null;

    const selectCols = `p.id, p.name, p.title, p.specialty, p.bio, p.location, p.email, p.phone,
               p.years_of_experience, p.languages, p.availability, p.profile_image_url,
               p.tags, p.created_at, p.rating, p.review_count, p.consultation_fee,
               p.consultation_modes, p.is_featured, p.user_id`;

    const rows = hasFts
      ? await db.rawQueryAll<ProfessionalRow>(
          `WITH tsq_cte AS (
            SELECT to_tsquery('english', $12) AS tsq
          ),
          filtered AS (
            SELECT ${selectCols},
                   tsq_cte.tsq FROM professionals p, tsq_cte
            WHERE
              ($1::text IS NULL OR LOWER(specialty) = LOWER($1::text))
              AND ($2::text IS NULL OR LOWER(location) LIKE LOWER($2::text))
              AND ($3::text IS NULL OR (
                (p.search_vector IS NOT NULL AND p.search_vector @@ tsq_cte.tsq)
                OR LOWER(name) LIKE LOWER($3::text)
              ))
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
          specialty, location, likeTerm, availability, tag, limit, offset,
          minFee, maxFee, consultationMode, language, tsQuery
        )
      : await db.rawQueryAll<ProfessionalRow>(
          `SELECT ${selectCols}
           FROM professionals p
           WHERE
             ($1::text IS NULL OR LOWER(specialty) = LOWER($1::text))
             AND ($2::text IS NULL OR LOWER(location) LIKE LOWER($2::text))
             AND ($3::text IS NULL OR LOWER(availability) = LOWER($3::text))
             AND ($4::text IS NULL OR LOWER(tags) LIKE LOWER($4::text))
             AND ($7::numeric IS NULL OR consultation_fee >= $7::numeric)
             AND ($8::numeric IS NULL OR consultation_fee <= $8::numeric)
             AND ($9::text IS NULL OR consultation_modes::jsonb @> to_jsonb($9::text))
             AND ($10::text IS NULL OR languages::jsonb @> to_jsonb($10::text))
           ORDER BY ${orderClause}
           LIMIT $5 OFFSET $6`,
          specialty, location, availability, tag, limit, offset,
          minFee, maxFee, consultationMode, language
        );

    const countRows = hasFts
      ? await db.rawQueryAll<{ count: string }>(
          `WITH tsq_cte AS (
            SELECT to_tsquery('english', $10) AS tsq
          )
          SELECT COUNT(*) as count FROM professionals p, tsq_cte
          WHERE
            ($1::text IS NULL OR LOWER(specialty) = LOWER($1::text))
            AND ($2::text IS NULL OR LOWER(location) LIKE LOWER($2::text))
            AND ($3::text IS NULL OR (
              (p.search_vector IS NOT NULL AND p.search_vector @@ tsq_cte.tsq)
              OR LOWER(name) LIKE LOWER($3::text)
            ))
            AND ($4::text IS NULL OR LOWER(availability) = LOWER($4::text))
            AND ($5::text IS NULL OR LOWER(tags) LIKE LOWER($5::text))
            AND ($6::numeric IS NULL OR consultation_fee >= $6::numeric)
            AND ($7::numeric IS NULL OR consultation_fee <= $7::numeric)
            AND ($8::text IS NULL OR consultation_modes::jsonb @> to_jsonb($8::text))
            AND ($9::text IS NULL OR languages::jsonb @> to_jsonb($9::text))`,
          specialty, location, likeTerm, availability, tag,
          minFee, maxFee, consultationMode, language, tsQuery
        )
      : await db.rawQueryAll<{ count: string }>(
          `SELECT COUNT(*) as count FROM professionals p
          WHERE
            ($1::text IS NULL OR LOWER(specialty) = LOWER($1::text))
            AND ($2::text IS NULL OR LOWER(location) LIKE LOWER($2::text))
            AND ($3::text IS NULL OR LOWER(availability) = LOWER($3::text))
            AND ($4::text IS NULL OR LOWER(tags) LIKE LOWER($4::text))
            AND ($5::numeric IS NULL OR consultation_fee >= $5::numeric)
            AND ($6::numeric IS NULL OR consultation_fee <= $6::numeric)
            AND ($7::text IS NULL OR consultation_modes::jsonb @> to_jsonb($7::text))
            AND ($8::text IS NULL OR languages::jsonb @> to_jsonb($8::text))`,
          specialty, location, availability, tag,
          minFee, maxFee, consultationMode, language
        );

    return {
      professionals: rows.map(rowToProfessional),
      total: parseInt(countRows[0]?.count ?? "0", 10),
    };
  }
);
