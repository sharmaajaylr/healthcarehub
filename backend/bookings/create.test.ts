import { describe, it, expect } from "vitest";
import { createBooking } from "./create";

describe("booking creation", () => {
  const validProfessionalId = "dr-arjun-mehta-002";
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  it("creates a booking successfully", async () => {
    const result = await createBooking({
      professionalId: validProfessionalId,
      patientName: "John Patient",
      contactEmail: "john@example.com",
      consultationMode: "online",
      requestedAt: futureDate,
    });
    expect(result.id).toBeTruthy();
    expect(result.professionalId).toBe(validProfessionalId);
    expect(result.patientName).toBe("John Patient");
    expect(result.status).toBe("pending");
  });

  it("rejects invalid email", async () => {
    await expect(
      createBooking({
        professionalId: validProfessionalId,
        patientName: "John",
        contactEmail: "not-valid",
        consultationMode: "online",
        requestedAt: futureDate,
      })
    ).rejects.toThrow();
  });

  it("rejects past date", async () => {
    await expect(
      createBooking({
        professionalId: validProfessionalId,
        patientName: "John",
        contactEmail: "john@example.com",
        consultationMode: "online",
        requestedAt: new Date(Date.now() - 1000).toISOString(),
      })
    ).rejects.toThrow();
  });

  it("rejects invalid consultation mode", async () => {
    await expect(
      createBooking({
        professionalId: validProfessionalId,
        patientName: "John",
        contactEmail: "john@example.com",
        consultationMode: "in-person" as "online",
        requestedAt: futureDate,
      })
    ).rejects.toThrow();
  });

  it("rejects non-existent professional", async () => {
    await expect(
      createBooking({
        professionalId: "non-existent-id",
        patientName: "John",
        contactEmail: "john@example.com",
        consultationMode: "online",
        requestedAt: futureDate,
      })
    ).rejects.toThrow();
  });

  it("rejects empty patient name", async () => {
    await expect(
      createBooking({
        professionalId: validProfessionalId,
        patientName: "   ",
        contactEmail: "john@example.com",
        consultationMode: "online",
        requestedAt: futureDate,
      })
    ).rejects.toThrow();
  });
});
