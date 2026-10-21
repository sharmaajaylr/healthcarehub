import { api, APIError } from "encore.dev/api";
import { db } from "../db";
import { User, UserRow, rowToUser, validateEmail, VALID_ROLES, UserRole } from "./types";

interface RegisterParams {
  email: string;
  name: string;
  password: string;
  role?: UserRole;
}

export const register = api<RegisterParams, { user: User; token: string }>(
  { expose: true, method: "POST", path: "/auth/register" },
  async ({ email, name, password, role }) => {
    if (!email.trim()) throw APIError.invalidArgument("email is required");
    if (!validateEmail(email)) throw APIError.invalidArgument("email must be valid");
    if (!name.trim()) throw APIError.invalidArgument("name is required");
    if (!password || password.length < 6) throw APIError.invalidArgument("password must be at least 6 characters");
    const userRole: UserRole = (role && (VALID_ROLES as string[]).includes(role)) ? role : "patient";

    const existing = await db.queryRow<{ id: string }>`SELECT id FROM users WHERE LOWER(email) = LOWER(${email.trim()})`;
    if (existing) throw APIError.alreadyExists("an account with this email already exists");

    const userId = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const passwordHash = Buffer.from(password).toString("base64");

    const userRow = await db.queryRow<UserRow>`
      INSERT INTO users (id, email, name, role, password_hash)
      VALUES (${userId}, ${email.trim().toLowerCase()}, ${name.trim()}, ${userRole}, ${passwordHash})
      RETURNING *
    `;

    const token = `tok-${Date.now()}-${Math.random().toString(36).slice(2, 16)}`;
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await db.exec`
      INSERT INTO sessions (token, user_id, expires_at) VALUES (${token}, ${userId}, ${expiresAt})
    `;

    return { user: rowToUser(userRow!), token };
  }
);
