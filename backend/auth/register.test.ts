import { describe, it, expect, beforeEach } from "vitest";
import { register } from "./register";
import { login } from "./login";
import { db } from "../db";

describe("auth registration", () => {
  const testEmail = `test-${Date.now()}@example.com`;

  it("registers a new user successfully", async () => {
    const result = await register({ email: testEmail, name: "Test User", password: "password123" });
    expect(result.user.email).toBe(testEmail.toLowerCase());
    expect(result.user.name).toBe("Test User");
    expect(result.user.role).toBe("patient");
    expect(result.token).toBeTruthy();
  });

  it("rejects duplicate email", async () => {
    await expect(
      register({ email: testEmail, name: "Another User", password: "password123" })
    ).rejects.toThrow();
  });

  it("rejects invalid email", async () => {
    await expect(
      register({ email: "not-an-email", name: "User", password: "password123" })
    ).rejects.toThrow();
  });

  it("rejects short password", async () => {
    await expect(
      register({ email: `short-${Date.now()}@example.com`, name: "User", password: "abc" })
    ).rejects.toThrow();
  });

  it("stores bcrypt hash not plaintext", async () => {
    const email = `hash-${Date.now()}@example.com`;
    await register({ email, name: "Hash Test", password: "securepassword" });
    const row = await db.queryRow<{ password_hash: string }>`
      SELECT password_hash FROM users WHERE LOWER(email) = ${email.toLowerCase()}
    `;
    expect(row?.password_hash).not.toBe("securepassword");
    expect(row?.password_hash).not.toBe(Buffer.from("securepassword").toString("base64"));
    expect(row?.password_hash.startsWith("$2b$")).toBe(true);
  });
});

describe("auth login", () => {
  const loginEmail = `login-${Date.now()}@example.com`;
  const loginPassword = "loginpassword123";

  beforeEach(async () => {
    try {
      await register({ email: loginEmail, name: "Login User", password: loginPassword });
    } catch {
    }
  });

  it("logs in with correct credentials", async () => {
    const result = await login({ email: loginEmail, password: loginPassword });
    expect(result.user.email).toBe(loginEmail.toLowerCase());
    expect(result.token).toBeTruthy();
  });

  it("rejects wrong password", async () => {
    await expect(
      login({ email: loginEmail, password: "wrongpassword" })
    ).rejects.toThrow();
  });

  it("rejects non-existent email", async () => {
    await expect(
      login({ email: "nobody@example.com", password: "anypassword" })
    ).rejects.toThrow();
  });
});
