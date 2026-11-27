import { api, APIError } from "encore.dev/api";
import { db } from "../db";
import { Booking, BookingRow, rowToBooking, validateEmail, VALID_MODES, ConsultationMode } from "./types";
import { bookingEventsTopic } from "../notifications/topics";

interface CreateBookingParams {
  professionalId: string;
  patientName: string;
  contactEmail: string;
  consultationMode: ConsultationMode;
  requestedAt: string;
}

export const createBooking = api<CreateBookingParams, Booking>(
  { expose: true, method: "POST", path: "/bookings" },
  async (params) => {
    if (!params.patientName.trim()) throw APIError.invalidArgument("patientName must not be empty");
    if (!params.contactEmail.trim()) throw APIError.invalidArgument("contactEmail must not be empty");
    if (!validateEmail(params.contactEmail)) throw APIError.invalidArgument("contactEmail must be a valid email");
    if (!(VALID_MODES as string[]).includes(params.consultationMode))
      throw APIError.invalidArgument(`consultationMode must be one of: ${VALID_MODES.join(", ")}`);

    const requestedAt = new Date(params.requestedAt);
    if (isNaN(requestedAt.getTime())) throw APIError.invalidArgument("requestedAt must be a valid ISO date string");
    if (requestedAt.getTime() <= Date.now()) throw APIError.invalidArgument("requestedAt must be a future date and time");

    const professional = await db.queryRow<{ id: string; consultation_fee: number }>`
      SELECT id, consultation_fee FROM professionals WHERE id = ${params.professionalId}
    `;
    if (!professional) throw APIError.notFound(`Professional "${params.professionalId}" not found`);

    const id = crypto.randomUUID();

    const row = await db.queryRow<BookingRow>`
      INSERT INTO bookings (id, professional_id, patient_name, contact_email, consultation_mode, requested_at, status)
      VALUES (${id}, ${params.professionalId}, ${params.patientName.trim()}, ${params.contactEmail.trim()}, ${params.consultationMode}, ${requestedAt}, 'pending')
      RETURNING *
    `;

    const gross = professional.consultation_fee;
    if (gross > 0) {
      const platformPct = 0.30;
      const doctorPct = 0.70;
      const earningId = crypto.randomUUID();
      await db.exec`
        INSERT INTO doctor_earnings (id, professional_id, booking_id, gross_amount, platform_fee, doctor_payout)
        VALUES (
          ${earningId},
          ${params.professionalId},
          ${id},
          ${gross},
          ${Math.round(gross * platformPct)},
          ${Math.round(gross * doctorPct)}
        )
      `;
    }

    const booking = rowToBooking(row!);

    const profRow = await db.queryRow<{ name: string }>`SELECT name FROM professionals WHERE id = ${params.professionalId}`;
    await bookingEventsTopic.publish({
      bookingId: booking.id,
      professionalId: booking.professionalId,
      professionalName: profRow?.name ?? "",
      patientName: booking.patientName,
      contactEmail: booking.contactEmail,
      consultationMode: booking.consultationMode,
      requestedAt: booking.requestedAt,
      status: booking.status,
      eventType: "created",
    });

    return booking;
  }
);
