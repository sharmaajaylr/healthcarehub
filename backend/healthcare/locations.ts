import { api } from "encore.dev/api";
import { db } from "../db";

interface LocationsResponse {
  locations: string[];
}

export const getLocations = api<void, LocationsResponse>(
  { expose: true, method: "GET", path: "/professionals/locations" },
  async () => {
    const rows = await db.queryAll<{ location: string }>`
      SELECT DISTINCT location FROM professionals ORDER BY location ASC
    `;
    return { locations: rows.map((r) => r.location) };
  }
);
