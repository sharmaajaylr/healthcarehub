import { api, APIError } from "encore.dev/api";
import { db } from "../db";
import { Booking, BookingRow, BookingStatus, rowToBooking, VALID_STATUSES } from "./types";
import { bookingEventsTopic, BookingEventType } from "../notifications/topics";

interface UpdateStatusParams {
  id: string;
  status: BookingStatus;
}

export const updateBookingStatus = api<UpdateStatusParams, Booking>(
  { expose: true, method: "PATCH", path: "/bookings/:id/status" },
  async ({ id, status }) => {
    if (status === "pending") throw APIError.invalidArgument("status must be 'confirmed' or 'cancelled'");
    if (!(VALID_STATUSES as string[]).includes(status))
      throw APIError.invalidArgument(`status must be one of: ${VALID_STATUSES.join(", ")}`);

    const row = await db.queryRow<BookingRow>`
      UPDATE bookings SET status = ${status} WHERE id = ${id} RETURNING *
    `;
    if (!row) throw APIError.notFound(`Booking "${id}" not found`);

    const booking = rowToBooking(row);
    const profRow = await db.queryRow<{ name: string }>`SELECT name FROM professionals WHERE id = ${booking.professionalId}`;
    const eventType: BookingEventType = status === "confirmed" ? "confirmed" : "cancelled";
    await bookingEventsTopic.publish({
      bookingId: booking.id,
      professionalId: booking.professionalId,
      professionalName: profRow?.name ?? "",
      patientName: booking.patientName,
      contactEmail: booking.contactEmail,
      consultationMode: booking.consultationMode,
      requestedAt: booking.requestedAt,
      status: booking.status,
      eventType,
    });

    return booking;
  }
);
