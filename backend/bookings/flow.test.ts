import { describe, it, expect, vi, afterEach } from "vitest";
import { createBooking } from "./create";
import { updateBookingStatus } from "./updateStatus";
import * as encoreAuth from "~encore/auth";
import { db } from "../db";

const PROFESSIONAL_ID = "dr-arjun-mehta-002";

function futureDate(offsetDays = 7, offsetMinutes = 0): string {
  const d = new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000 + offsetMinutes * 60 * 1000);
  return d.toISOString();
}

function mockAdmin() {
  vi.spyOn(encoreAuth, "getAuthData").mockReturnValue({
    userID: "admin-user-1",
    email: "admin@example.com",
    name: "Admin",
    role: "admin",
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("full booking lifecycle", () => {
  it("creates a booking successfully and verifies initial state", async () => {
    const requested = futureDate(7);
    const booking = await createBooking({
      professionalId: PROFESSIONAL_ID,
      patientName: "Flow Test Patient",
      contactEmail: `flow-${Date.now()}@example.com`,
      consultationMode: "online",
      requestedAt: requested,
    });

    expect(booking.id).toBeTruthy();
    expect(booking.status).toBe("pending");
    expect(booking.professionalId).toBe(PROFESSIONAL_ID);
    expect(booking.consultationMode).toBe("online");
    expect(booking.meetingUrl).toBeNull();
  });

  it("detects slot conflict for overlapping bookings", async () => {
    const requested = futureDate(8);

    await createBooking({
      professionalId: PROFESSIONAL_ID,
      patientName: "Conflict Seed Patient",
      contactEmail: `conflict-seed-${Date.now()}@example.com`,
      consultationMode: "online",
      requestedAt: requested,
    });

    await expect(
      createBooking({
        professionalId: PROFESSIONAL_ID,
        patientName: "Conflict Patient",
        contactEmail: `conflict-${Date.now()}@example.com`,
        consultationMode: "online",
        requestedAt: requested,
      })
    ).rejects.toThrow();
  });

  it("non-overlapping slots (> 30 min apart) do not conflict", async () => {
    const base = futureDate(9);
    const offset = futureDate(9, 60);

    const b1 = await createBooking({
      professionalId: PROFESSIONAL_ID,
      patientName: "Non-conflict A",
      contactEmail: `nconflict-a-${Date.now()}@example.com`,
      consultationMode: "online",
      requestedAt: base,
    });

    const b2 = await createBooking({
      professionalId: PROFESSIONAL_ID,
      patientName: "Non-conflict B",
      contactEmail: `nconflict-b-${Date.now()}@example.com`,
      consultationMode: "online",
      requestedAt: offset,
    });

    expect(b1.id).toBeTruthy();
    expect(b2.id).toBeTruthy();
    expect(b1.id).not.toBe(b2.id);
  });

  it("confirms a pending booking and sets meeting_url for online mode", async () => {
    const booking = await createBooking({
      professionalId: PROFESSIONAL_ID,
      patientName: "Confirm Flow Patient",
      contactEmail: `confirm-flow-${Date.now()}@example.com`,
      consultationMode: "online",
      requestedAt: futureDate(10),
    });

    expect(booking.status).toBe("pending");
    expect(booking.meetingUrl).toBeNull();

    mockAdmin();
    const confirmed = await updateBookingStatus({ id: booking.id, status: "confirmed" });

    expect(confirmed.status).toBe("confirmed");
    expect(confirmed.meetingUrl).toBeTruthy();
    expect(confirmed.meetingUrl).toContain("meet.healthcarehub.in");
  });

  it("confirms an in-clinic booking without setting meeting_url", async () => {
    const booking = await createBooking({
      professionalId: PROFESSIONAL_ID,
      patientName: "Clinic Flow Patient",
      contactEmail: `clinic-flow-${Date.now()}@example.com`,
      consultationMode: "in-clinic",
      requestedAt: futureDate(11),
    });

    mockAdmin();
    const confirmed = await updateBookingStatus({ id: booking.id, status: "confirmed" });

    expect(confirmed.status).toBe("confirmed");
    expect(confirmed.meetingUrl).toBeNull();
  });

  it("verifies doctor_earnings record is created with 70/30 split", async () => {
    const booking = await createBooking({
      professionalId: PROFESSIONAL_ID,
      patientName: "Earnings Flow Patient",
      contactEmail: `earnings-flow-${Date.now()}@example.com`,
      consultationMode: "online",
      requestedAt: futureDate(12),
    });

    expect(booking.grossAmount).toBeGreaterThan(0);
    expect(booking.discountedAmount).toBeGreaterThan(0);

    const earningsRow = await db.queryRow<{
      id: string;
      gross_amount: number;
      platform_fee: number;
      doctor_payout: number;
    }>`
      SELECT id, gross_amount, platform_fee, doctor_payout
      FROM doctor_earnings
      WHERE booking_id = ${booking.id}
    `;

    expect(earningsRow).not.toBeNull();
    expect(earningsRow!.gross_amount).toBe(booking.discountedAmount);

    const expectedPlatform = Math.round(booking.discountedAmount * 0.30);
    const expectedDoctor = Math.round(booking.discountedAmount * 0.70);
    expect(earningsRow!.platform_fee).toBe(expectedPlatform);
    expect(earningsRow!.doctor_payout).toBe(expectedDoctor);

    const total = earningsRow!.platform_fee + earningsRow!.doctor_payout;
    expect(total).toBe(booking.discountedAmount);
  });

  it("confirms a booking then cancels it", async () => {
    const booking = await createBooking({
      professionalId: PROFESSIONAL_ID,
      patientName: "Cancel After Confirm",
      contactEmail: `cancel-confirmed-${Date.now()}@example.com`,
      consultationMode: "online",
      requestedAt: futureDate(13),
    });

    mockAdmin();
    const confirmed = await updateBookingStatus({ id: booking.id, status: "confirmed" });
    expect(confirmed.status).toBe("confirmed");

    vi.restoreAllMocks();
    mockAdmin();
    const cancelled = await updateBookingStatus({ id: booking.id, status: "cancelled" });
    expect(cancelled.status).toBe("cancelled");
  });

  it("rejects confirmation of a non-existent booking", async () => {
    mockAdmin();
    await expect(
      updateBookingStatus({ id: "non-existent-booking-xyz-flow", status: "confirmed" })
    ).rejects.toThrow();
  });

  it("rejects booking with invalid consultation mode", async () => {
    await expect(
      createBooking({
        professionalId: PROFESSIONAL_ID,
        patientName: "Invalid Mode",
        contactEmail: `invalid-mode-${Date.now()}@example.com`,
        consultationMode: "in-person" as "online",
        requestedAt: futureDate(14),
      })
    ).rejects.toThrow();
  });

  it("rejects booking for non-existent professional", async () => {
    await expect(
      createBooking({
        professionalId: "non-existent-prof-id",
        patientName: "Ghost Patient",
        contactEmail: `ghost-${Date.now()}@example.com`,
        consultationMode: "online",
        requestedAt: futureDate(15),
      })
    ).rejects.toThrow();
  });
});
