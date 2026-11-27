import { Header, APIError, Gateway } from "encore.dev/api";
import { authHandler } from "encore.dev/auth";
import { db } from "../db";
import { UserRow, rowToUser } from "./types";

interface AuthParams {
  authorization?: Header<"Authorization">;
}

export interface AuthData {
  userID: string;
  email: string;
  name: string;
  role: string;
}

export const auth = authHandler<AuthParams, AuthData>(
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

    await db.exec`
      UPDATE sessions SET expires_at = NOW() + INTERVAL '30 days' WHERE token = ${token}
    `;

    const user = rowToUser(userRow);
    return {
      userID: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }
);

export const gw = new Gateway({ authHandler: auth });
