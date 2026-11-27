import { api, APIError } from "encore.dev/api";
import bcrypt from "bcrypt";
import { db } from "../db";
import { validateEmail } from "../lib/validators";
import { User, UserRow, rowToUser } from "./types";

interface LoginParams {
  email: string;
  password: string;
}

export const login = api<LoginParams, { user: User; token: string }>(
  { expose: true, method: "POST", path: "/auth/login" },
  async ({ email, password }) => {
    if (!email.trim()) throw APIError.invalidArgument("email is required");
    if (!validateEmail(email)) throw APIError.invalidArgument("invalid email");
    if (!password) throw APIError.invalidArgument("password is required");

    const userRow = await db.queryRow<UserRow>`
      SELECT * FROM users WHERE LOWER(email) = LOWER(${email.trim()})
    `;
    if (!userRow) throw APIError.unauthenticated("invalid email or password");

    const valid = await bcrypt.compare(password, userRow.password_hash);
    if (!valid) throw APIError.unauthenticated("invalid email or password");

    const token = `tok-${Date.now()}-${Math.random().toString(36).slice(2, 16)}`;
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await db.exec`
      INSERT INTO sessions (token, user_id, expires_at) VALUES (${token}, ${userRow.id}, ${expiresAt})
    `;

    return { user: rowToUser(userRow), token };
  }
);
