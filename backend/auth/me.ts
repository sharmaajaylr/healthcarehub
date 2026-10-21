import { api, APIError, Header } from "encore.dev/api";
import { db } from "../db";
import { User, UserRow, rowToUser } from "./types";

interface MeParams {
  authorization: Header<"Authorization">;
}

export const me = api<MeParams, { user: User }>(
  { expose: true, method: "GET", path: "/auth/me" },
  async ({ authorization }) => {
    const token = authorization?.replace("Bearer ", "").trim();
    if (!token) throw APIError.unauthenticated("missing token");

    const sessionRow = await db.queryRow<{ user_id: string; expires_at: Date }>`
      SELECT user_id, expires_at FROM sessions WHERE token = ${token}
    `;
    if (!sessionRow) throw APIError.unauthenticated("invalid or expired session");
    if (sessionRow.expires_at < new Date()) {
      await db.exec`DELETE FROM sessions WHERE token = ${token}`;
      throw APIError.unauthenticated("session expired");
    }

    const userRow = await db.queryRow<UserRow>`SELECT * FROM users WHERE id = ${sessionRow.user_id}`;
    if (!userRow) throw APIError.unauthenticated("user not found");

    return { user: rowToUser(userRow) };
  }
);
