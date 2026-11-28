import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { Booking, BookingRow, BookingStatus, rowToBooking, VALID_STATUSES } from "./types";
import { bookingEventsTopic, BookingEventType } from "../notifications/topics";

interface UpdateStatusParams {
  id: string;
  status: BookingStatus;
}

function generateMeetingUrl(bookingId: string): string {
  const roomId = crypto.randomUUID();
  return `https://meet.healthcarehub.in/room/${roomId}?booking=${bookingId}`;
}

export const updateBookingStatus = api<UpdateStatusParams, Booking>(
  { expose: true, auth: true, method: "PATCH", path: "/bookings/:id/status" },
  async ({ id, status }) => {
    if (status === "pending") throw APIError.invalidArgument("status must be 'confirmed' or 'cancelled'");
    if (!(VALID_STATUSES as string[]).includes(status))
      throw APIError.invalidArgument(`status must be one of: ${VALID_STATUSES.join(", ")}`);

    const authData = getAuthData()!;

    const existing = await db.queryRow<BookingRow & { professional_user_id: string | null }>`
      SELECT b.*, p.user_id AS professional_user_id
      FROM bookings b
      LEFT JOIN professionals p ON b.professional_id = p.id
      WHERE b.id = ${id}
    `;
    if (!existing) throw APIError.notFound(`Booking "${id}" not found`);

    const isAdmin = authData.role === "admin";
    const isLinkedProfessional = existing.professional_user_id === authData.userID;
    const isPatientOwner = existing.contact_email.toLowerCase() === authData.email.toLowerCase();

    if (!isAdmin && !isLinkedProfessional && !isPatientOwner) {
      throw APIError.permissionDenied("you are not authorized to update this booking's status");
    }

    if (!isAdmin && !isLinkedProfessional && isPatientOwner) {
      if (status !== "cancelled") {
        throw APIError.permissionDenied("patients can only cancel their own bookings");
      }
    }

    let meetingUrl: string | null = existing.meeting_url ?? null;
    if (status === "confirmed" && existing.consultation_mode === "online" && !meetingUrl) {
      meetingUrl = generateMeetingUrl(id);
    }

    const row = await db.queryRow<BookingRow>`
      UPDATE bookings SET status = ${status}, meeting_url = ${meetingUrl} WHERE id = ${id} RETURNING *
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
      meetingUrl: booking.meetingUrl,
    });

    return booking;
  }
);
