import { api } from "encore.dev/api";
import { db } from "../db";

interface LanguagesResponse {
  languages: string[];
}

export const getLanguages = api<void, LanguagesResponse>(
  { expose: true, method: "GET", path: "/professionals/languages" },
  async () => {
    const rows = await db.queryAll<{ lang: string }>`
      SELECT DISTINCT jsonb_array_elements_text(languages::jsonb) AS lang
      FROM professionals
      ORDER BY lang ASC
    `;
    return { languages: rows.map((r) => r.lang) };
  }
);
