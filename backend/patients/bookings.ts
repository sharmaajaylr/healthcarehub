import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { Booking, BookingRow, rowToBooking } from "../bookings/types";
import { bookingEventsTopic } from "../notifications/topics";

interface PatientBookingsResponse {
  bookings: Booking[];
}

interface CancelBookingParams {
  id: string;
}

interface RescheduleBookingParams {
  id: string;
  requestedAt: string;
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

export const rescheduleMyBooking = api<RescheduleBookingParams, Booking>(
  { expose: true, auth: true, method: "PATCH", path: "/patients/bookings/:id/reschedule" },
  async ({ id, requestedAt }) => {
    const authData = getAuthData()!;

    const newTime = new Date(requestedAt);
    if (isNaN(newTime.getTime())) throw APIError.invalidArgument("requestedAt must be a valid ISO date string");
    if (newTime.getTime() <= Date.now()) throw APIError.invalidArgument("requestedAt must be in the future");

    const existing = await db.queryRow<BookingRow>`SELECT * FROM bookings WHERE id = ${id}`;
    if (!existing) throw APIError.notFound("booking not found");
    if (existing.contact_email.toLowerCase() !== authData.email.toLowerCase())
      throw APIError.permissionDenied("you can only reschedule your own bookings");
    if (existing.status !== "pending")
      throw APIError.failedPrecondition("only pending bookings can be rescheduled");

    const availRow = await db.queryRow<{ id: string }>`
      SELECT id FROM doctor_availability
      WHERE professional_id = ${existing.professional_id}
        AND day_of_week = EXTRACT(DOW FROM ${newTime}::timestamptz)::int
        AND start_time <= TO_CHAR(${newTime}::timestamptz AT TIME ZONE 'UTC', 'HH24:MI')
        AND end_time > TO_CHAR(${newTime}::timestamptz AT TIME ZONE 'UTC', 'HH24:MI')
    `;
    if (!availRow) throw APIError.failedPrecondition("the professional has no availability slot at the requested time");

    const row = await db.queryRow<BookingRow>`
      UPDATE bookings SET requested_at = ${newTime} WHERE id = ${id} RETURNING *
    `;
    return rowToBooking(row!);
  }
);
