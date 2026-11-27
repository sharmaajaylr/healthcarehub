import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { User, UserRow, rowToUser } from "./types";

export const me = api<void, { user: User }>(
  { expose: true, auth: true, method: "GET", path: "/auth/me" },
  async () => {
    const authData = getAuthData()!;
    const userRow = await db.queryRow<UserRow>`SELECT * FROM users WHERE id = ${authData.userID}`;
    if (!userRow) {
      const user: User = {
        id: authData.userID,
        email: authData.email,
        name: authData.name,
        role: authData.role as User["role"],
        createdAt: new Date().toISOString(),
      };
      return { user };
    }
    return { user: rowToUser(userRow) };
  }
);
