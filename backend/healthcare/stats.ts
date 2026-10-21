import { api } from "encore.dev/api";
import { db } from "../db";

interface SpecialtyCount {
  specialty: string;
  count: number;
}

interface AvailabilityCount {
  availability: string;
  count: number;
}

interface ProfessionalsStatsResponse {
  total: number;
  bySpecialty: SpecialtyCount[];
  byAvailability: AvailabilityCount[];
  avgYearsOfExperience: number;
}

export const getProfessionalsStats = api<void, ProfessionalsStatsResponse>(
  { expose: true, method: "GET", path: "/professionals/stats" },
  async () => {
    const totalRow = await db.queryRow<{ total: string }>`
      SELECT COUNT(*) as total FROM professionals
    `;

    const avgRow = await db.queryRow<{ avg: string | null }>`
      SELECT AVG(years_of_experience) as avg FROM professionals
    `;

    const specialtyRows = db.query<{ specialty: string; count: string }>`
      SELECT specialty, COUNT(*) as count FROM professionals
      GROUP BY specialty ORDER BY count DESC
    `;

    const availabilityRows = db.query<{ availability: string; count: string }>`
      SELECT availability, COUNT(*) as count FROM professionals
      GROUP BY availability
    `;

    const bySpecialty: SpecialtyCount[] = [];
    for await (const row of specialtyRows) {
      bySpecialty.push({ specialty: row.specialty, count: parseInt(row.count, 10) });
    }

    const byAvailability: AvailabilityCount[] = [];
    for await (const row of availabilityRows) {
      byAvailability.push({ availability: row.availability, count: parseInt(row.count, 10) });
    }

    return {
      total: parseInt(totalRow?.total ?? "0", 10),
      bySpecialty,
      byAvailability,
      avgYearsOfExperience: parseFloat(parseFloat(avgRow?.avg ?? "0").toFixed(1)),
    };
  }
);
