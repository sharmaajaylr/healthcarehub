import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { Booking, BookingRow, rowToBooking } from "../bookings/types";
import { bookingEventsTopic, BookingEventType } from "../notifications/topics";

interface PatientBookingsResponse {
  bookings: Booking[];
}

interface CancelBookingParams {
  id: string;
}

export const getMyBookings = api<void, PatientBookingsResponse>(
  { expose: true, auth: true, method: "GET", path: "/patients/bookings" },
  async () => {
    const authData = getAuthData()!;
    const rows = await db.queryAll<BookingRow>`
      SELECT * FROM bookings WHERE LOWER(contact_email) = LOWER(${authData.email})
      ORDER BY created_at DESC
    `;
    return { bookings: rows.map(rowToBooking) };
  }
);

export const cancelMyBooking = api<CancelBookingParams, Booking>(
  { expose: true, auth: true, method: "POST", path: "/patients/bookings/:id/cancel" },
  async ({ id }) => {
    const authData = getAuthData()!;
    const existing = await db.queryRow<BookingRow>`SELECT * FROM bookings WHERE id = ${id}`;
    if (!existing) throw APIError.notFound("booking not found");
    if (existing.contact_email.toLowerCase() !== authData.email.toLowerCase())
      throw APIError.permissionDenied("you can only cancel your own bookings");
    if (existing.status !== "pending")
      throw APIError.failedPrecondition("only pending bookings can be cancelled");

    const row = await db.queryRow<BookingRow>`
      UPDATE bookings SET status = 'cancelled' WHERE id = ${id} RETURNING *
    `;
    const booking = rowToBooking(row!);

    const profRow = await db.queryRow<{ name: string }>`SELECT name FROM professionals WHERE id = ${booking.professionalId}`;
    await bookingEventsTopic.publish({
      bookingId: booking.id,
      professionalId: booking.professionalId,
      professionalName: profRow?.name ?? "",
      patientName: booking.patientName,
      contactEmail: booking.contactEmail,
      consultationMode: booking.consultationMode,
      requestedAt: booking.requestedAt,
      status: "cancelled",
      eventType: "cancelled",
    });

    return booking;
  }
);
