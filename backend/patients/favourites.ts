import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { Professional, ProfessionalRow, rowToProfessional } from "../healthcare/types";

interface FavouriteParams {
  professionalId: string;
}

interface FavouritesResponse {
  professionals: Professional[];
}

export const addFavourite = api<FavouriteParams, void>(
  { expose: true, auth: true, method: "POST", path: "/patients/favourites" },
  async ({ professionalId }) => {
    const authData = getAuthData()!;
    const prof = await db.queryRow<{ id: string }>`SELECT id FROM professionals WHERE id = ${professionalId}`;
    if (!prof) throw APIError.notFound("professional not found");

    const id = crypto.randomUUID();
    await db.exec`
      INSERT INTO patient_favourites (id, user_id, professional_id)
      VALUES (${id}, ${authData.userID}, ${professionalId})
      ON CONFLICT (user_id, professional_id) DO NOTHING
    `;
  }
);

export const removeFavourite = api<FavouriteParams, void>(
  { expose: true, auth: true, method: "DELETE", path: "/patients/favourites/:professionalId" },
  async ({ professionalId }) => {
    const authData = getAuthData()!;
    await db.exec`
      DELETE FROM patient_favourites WHERE user_id = ${authData.userID} AND professional_id = ${professionalId}
    `;
  }
);

export const getFavourites = api<void, FavouritesResponse>(
  { expose: true, auth: true, method: "GET", path: "/patients/favourites" },
  async () => {
    const authData = getAuthData()!;
    const rows = await db.queryAll<ProfessionalRow>`
      SELECT p.* FROM professionals p
      JOIN patient_favourites pf ON p.id = pf.professional_id
      WHERE pf.user_id = ${authData.userID}
      ORDER BY pf.created_at DESC
    `;
    return { professionals: rows.map(rowToProfessional) };
  }
);
