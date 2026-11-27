import { describe, it, expect, beforeAll } from "vitest";
import { updateBookingStatus } from "./updateStatus";
import { createBooking } from "./create";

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

  it("successfully confirms a pending booking", async () => {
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
    await expect(
      updateBookingStatus({ id: bookingId, status: "pending" })
    ).rejects.toThrow();
  });

  it("returns not-found for a non-existent booking ID", async () => {
    await expect(
      updateBookingStatus({ id: "non-existent-booking-id-xyz", status: "confirmed" })
    ).rejects.toThrow();
  });
});
