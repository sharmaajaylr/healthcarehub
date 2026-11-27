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
    const term = `%${q.trim()}%`;
    const rows = await db.queryAll<{ id: string; name: string; specialty: string; location: string }>`
      SELECT id, name, specialty, location
      FROM professionals
      WHERE LOWER(name) LIKE LOWER(${term})
         OR LOWER(specialty) LIKE LOWER(${term})
         OR LOWER(location) LIKE LOWER(${term})
      ORDER BY is_featured DESC, rating DESC
      LIMIT 8
    `;
    return { professionals: rows };
  }
);
