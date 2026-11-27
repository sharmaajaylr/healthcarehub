import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { db } from "../db";

interface SearchProfessionalsParams {
  q: Query<string>;
}

export interface ProfessionalSummary {
  id: string;
  name: string;
  specialty: string;
  location: string;
}

interface SearchProfessionalsResponse {
  professionals: ProfessionalSummary[];
}

export const searchProfessionals = api<SearchProfessionalsParams, SearchProfessionalsResponse>(
  { expose: true, method: "GET", path: "/professionals/search" },
  async ({ q }) => {
    if (!q || !q.trim()) return { professionals: [] };

    const term = q.trim();
    const tsQuery = term.split(/\s+/).filter(Boolean).map((w) => w + ":*").join(" & ");

    const rows = await db.rawQueryAll<{ id: string; name: string; specialty: string; location: string }>(
      `SELECT id, name, specialty, location
       FROM professionals
       WHERE search_vector @@ to_tsquery('english', $1)
          OR LOWER(name) LIKE LOWER($2)
          OR LOWER(specialty) LIKE LOWER($2)
          OR LOWER(location) LIKE LOWER($2)
       ORDER BY
         ts_rank(search_vector, to_tsquery('english', $1)) DESC,
         is_featured DESC,
         rating DESC
       LIMIT 10`,
      tsQuery,
      `%${term}%`
    );

    return { professionals: rows };
  }
);
