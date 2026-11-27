import { api, Header } from "encore.dev/api";
import { db } from "../db";

interface LogoutParams {
  authorization?: Header<"Authorization">;
}

export const logout = api<LogoutParams, void>(
  { expose: true, method: "POST", path: "/auth/logout" },
  async ({ authorization }) => {
    const token = authorization?.replace("Bearer ", "").trim();
    if (token) await db.exec`DELETE FROM sessions WHERE token = ${token}`;
  }
);
