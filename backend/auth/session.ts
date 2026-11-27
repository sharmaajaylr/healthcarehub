import { db } from "../db";

export async function createSession(userId: string): Promise<string> {
  const token = `tok-${Date.now()}-${Math.random().toString(36).slice(2, 16)}`;
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await db.exec`
    INSERT INTO sessions (token, user_id, expires_at) VALUES (${token}, ${userId}, ${expiresAt})
  `;
  return token;
}
