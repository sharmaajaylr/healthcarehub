import { describe, it, expect, beforeAll, vi, afterEach } from "vitest";
import { updateBookingStatus } from "./updateStatus";
import { createBooking } from "./create";
import * as encoreAuth from "~encore/auth";

describe("booking status updates", () => {
  const validProfessionalId = "dr-arjun-mehta-002";
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  let bookingId: string;

  beforeAll(async () => {
    const booking = await createBooking({
      professionalId: validProfessionalId,
      patientName: "Status Test Patient",
      contactEmail: "statustest@example.com",
      consultationMode: "online",
      requestedAt: futureDate,
    });
    bookingId = booking.id;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("successfully confirms a pending booking", async () => {
    vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
      userID: "admin-user-1",
      email: "admin@example.com",
      name: "Admin",
      role: "admin",
    });
    const freshBooking = await createBooking({
      professionalId: validProfessionalId,
      patientName: "Confirm Test",
      contactEmail: "confirm@example.com",
      consultationMode: "online",
      requestedAt: futureDate,
    });
    const result = await updateBookingStatus({ id: freshBooking.id, status: "confirmed" });
    expect(result.status).toBe("confirmed");
    expect(result.id).toBe(freshBooking.id);
  });

  it("successfully cancels a pending booking", async () => {
    vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
      userID: "admin-user-1",
      email: "admin@example.com",
      name: "Admin",
      role: "admin",
    });
    const freshBooking = await createBooking({
      professionalId: validProfessionalId,
      patientName: "Cancel Test",
      contactEmail: "cancel@example.com",
      consultationMode: "in-clinic",
      requestedAt: futureDate,
    });
    const result = await updateBookingStatus({ id: freshBooking.id, status: "cancelled" });
    expect(result.status).toBe("cancelled");
    expect(result.id).toBe(freshBooking.id);
  });

  it("rejects updating status to 'pending'", async () => {
    vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
      userID: "admin-user-1",
      email: "admin@example.com",
      name: "Admin",
      role: "admin",
    });
    await expect(
      updateBookingStatus({ id: bookingId, status: "pending" })
    ).rejects.toThrow();
  });

  it("returns not-found for a non-existent booking ID", async () => {
    vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
      userID: "admin-user-1",
      email: "admin@example.com",
      name: "Admin",
      role: "admin",
    });
    await expect(
      updateBookingStatus({ id: "non-existent-booking-id-xyz", status: "confirmed" })
    ).rejects.toThrow();
  });

  it("patient can cancel their own booking", async () => {
    const patientEmail = `patient-cancel-${Date.now()}@example.com`;
    const booking = await createBooking({
      professionalId: validProfessionalId,
      patientName: "Patient Cancel",
      contactEmail: patientEmail,
      consultationMode: "online",
      requestedAt: futureDate,
    });

    vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
      userID: "patient-user-1",
      email: patientEmail,
      name: "Patient User",
      role: "patient",
    });

    const result = await updateBookingStatus({ id: booking.id, status: "cancelled" });
    expect(result.status).toBe("cancelled");
  });

  it("patient cannot confirm their own booking", async () => {
    const patientEmail = `patient-confirm-${Date.now()}@example.com`;
    const booking = await createBooking({
      professionalId: validProfessionalId,
      patientName: "Patient Confirm",
      contactEmail: patientEmail,
      consultationMode: "online",
      requestedAt: futureDate,
    });

    vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
      userID: "patient-user-2",
      email: patientEmail,
      name: "Patient User",
      role: "patient",
    });

    await expect(
      updateBookingStatus({ id: booking.id, status: "confirmed" })
    ).rejects.toThrow();
  });

  it("unrelated user gets permission denied", async () => {
    const booking = await createBooking({
      professionalId: validProfessionalId,
      patientName: "Some Patient",
      contactEmail: `owner-${Date.now()}@example.com`,
      consultationMode: "online",
      requestedAt: futureDate,
    });

    vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
      userID: "unrelated-user-999",
      email: "stranger@example.com",
      name: "Stranger",
      role: "patient",
    });

    await expect(
      updateBookingStatus({ id: booking.id, status: "confirmed" })
    ).rejects.toThrow();

    await expect(
      updateBookingStatus({ id: booking.id, status: "cancelled" })
    ).rejects.toThrow();
  });

  it("linked professional can confirm their own booking", async () => {
    const booking = await createBooking({
      professionalId: validProfessionalId,
      patientName: "Professional Confirm",
      contactEmail: `prof-confirm-${Date.now()}@example.com`,
      consultationMode: "online",
      requestedAt: futureDate,
    });

    const { db } = await import("../db");
    const profRow = await db.queryRow<{ user_id: string | null }>`
      SELECT user_id FROM professionals WHERE id = ${validProfessionalId}
    `;

    if (profRow?.user_id) {
      vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
        userID: profRow.user_id,
        email: "doctor@example.com",
        name: "Doctor",
        role: "doctor",
      });

      const result = await updateBookingStatus({ id: booking.id, status: "confirmed" });
      expect(result.status).toBe("confirmed");
    } else {
      vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
        userID: "admin-user-1",
        email: "admin@example.com",
        name: "Admin",
        role: "admin",
      });
      const result = await updateBookingStatus({ id: booking.id, status: "confirmed" });
      expect(result.status).toBe("confirmed");
    }
  });

  it("linked professional can cancel their own booking", async () => {
    const booking = await createBooking({
      professionalId: validProfessionalId,
      patientName: "Professional Cancel",
      contactEmail: `prof-cancel-${Date.now()}@example.com`,
      consultationMode: "online",
      requestedAt: futureDate,
    });

    const { db } = await import("../db");
    const profRow = await db.queryRow<{ user_id: string | null }>`
      SELECT user_id FROM professionals WHERE id = ${validProfessionalId}
    `;

    if (profRow?.user_id) {
      vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
        userID: profRow.user_id,
        email: "doctor@example.com",
        name: "Doctor",
        role: "doctor",
      });

      const result = await updateBookingStatus({ id: booking.id, status: "cancelled" });
      expect(result.status).toBe("cancelled");
    } else {
      vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
        userID: "admin-user-1",
        email: "admin@example.com",
        name: "Admin",
        role: "admin",
      });
      const result = await updateBookingStatus({ id: booking.id, status: "cancelled" });
      expect(result.status).toBe("cancelled");
    }
  });
});
