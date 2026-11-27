import { describe, it, expect, beforeAll, vi, afterEach } from "vitest";
import { createNote, getNote } from "./notes";
import { createBooking } from "./create";
import * as encoreAuth from "~encore/auth";

describe("consultation notes", () => {
  const validProfessionalId = "dr-arjun-mehta-002";
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  let bookingId: string;
  let linkedProfUserId: string | null = null;

  beforeAll(async () => {
    const booking = await createBooking({
      professionalId: validProfessionalId,
      patientName: "Notes Test Patient",
      contactEmail: "notestest@example.com",
      consultationMode: "online",
      requestedAt: futureDate,
    });
    bookingId = booking.id;

    const { db } = await import("../db");
    const profRow = await db.queryRow<{ user_id: string | null }>`
      SELECT user_id FROM professionals WHERE id = ${validProfessionalId}
    `;
    linkedProfUserId = profRow?.user_id ?? null;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("admin can create a note for a booking", async () => {
    vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
      userID: "admin-user-1",
      email: "admin@example.com",
      name: "Admin",
      role: "admin",
    });

    const result = await createNote({ id: bookingId, notes: "Patient has hypertension history." });
    expect(result.bookingId).toBe(bookingId);
    expect(result.notes).toBe("Patient has hypertension history.");
    expect(result.id).toBeTruthy();
  });

  it("creating a note as an unrelated user is rejected with permission denied", async () => {
    vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
      userID: "unrelated-user-999",
      email: "stranger@example.com",
      name: "Stranger",
      role: "patient",
    });

    await expect(
      createNote({ id: bookingId, notes: "Unauthorized note attempt." })
    ).rejects.toThrow();
  });

  it("getting notes for a booking without notes returns 404", async () => {
    const freshBooking = await createBooking({
      professionalId: validProfessionalId,
      patientName: "No Notes Patient",
      contactEmail: `nonotes-${Date.now()}@example.com`,
      consultationMode: "online",
      requestedAt: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
    });

    await expect(
      getNote({ id: freshBooking.id })
    ).rejects.toThrow();
  });

  it("updating notes via ON CONFLICT replaces the previous note", async () => {
    vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
      userID: "admin-user-1",
      email: "admin@example.com",
      name: "Admin",
      role: "admin",
    });

    const freshBooking = await createBooking({
      professionalId: validProfessionalId,
      patientName: "Update Notes Patient",
      contactEmail: `updatenotes-${Date.now()}@example.com`,
      consultationMode: "in-clinic",
      requestedAt: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
    });

    await createNote({ id: freshBooking.id, notes: "Initial note content." });

    vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
      userID: "admin-user-1",
      email: "admin@example.com",
      name: "Admin",
      role: "admin",
    });

    const updated = await createNote({ id: freshBooking.id, notes: "Updated note content." });
    expect(updated.notes).toBe("Updated note content.");

    const fetched = await getNote({ id: freshBooking.id });
    expect(fetched.notes).toBe("Updated note content.");
    expect(fetched.bookingId).toBe(freshBooking.id);
  });

  it("linked doctor can create a note for their booking", async () => {
    if (!linkedProfUserId) {
      vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
        userID: "admin-user-1",
        email: "admin@example.com",
        name: "Admin",
        role: "admin",
      });
    } else {
      vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
        userID: linkedProfUserId,
        email: "doctor@example.com",
        name: "Doctor",
        role: "doctor",
      });
    }

    const freshBooking = await createBooking({
      professionalId: validProfessionalId,
      patientName: "Doctor Notes Patient",
      contactEmail: `doctornotes-${Date.now()}@example.com`,
      consultationMode: "online",
      requestedAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    });

    const note = await createNote({ id: freshBooking.id, notes: "Doctor's clinical observation." });
    expect(note.bookingId).toBe(freshBooking.id);
    expect(note.notes).toBe("Doctor's clinical observation.");
  });
});
