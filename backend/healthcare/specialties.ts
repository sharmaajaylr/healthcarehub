import { api } from "encore.dev/api";
import { db } from "../db";

interface SpecialtiesResponse {
  specialties: string[];
}

export const getSpecialties = api<void, SpecialtiesResponse>(
  { expose: true, method: "GET", path: "/professionals/specialties" },
  async () => {
    const rows = await db.queryAll<{ specialty: string }>`
      SELECT DISTINCT specialty FROM professionals ORDER BY specialty ASC
    `;
    return { specialties: rows.map((r) => r.specialty) };
  }
);
