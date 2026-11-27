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
  couponCode?: string;
}

interface CreateBookingResponse extends Booking {
  grossAmount: number;
  discountedAmount: number;
  discountPct: number;
}

export const createBooking = api<CreateBookingParams, CreateBookingResponse>(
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

    const slotWindowMs = 30 * 60 * 1000;
    const slotStart = new Date(requestedAt.getTime() - slotWindowMs);
    const slotEnd = new Date(requestedAt.getTime() + slotWindowMs);

    const conflict = await db.queryRow<{ id: string }>`
      SELECT id FROM bookings
      WHERE professional_id = ${params.professionalId}
        AND status IN ('pending', 'confirmed')
        AND requested_at > ${slotStart}
        AND requested_at < ${slotEnd}
      LIMIT 1
    `;
    if (conflict) {
      throw APIError.failedPrecondition("This slot is already taken. Please choose a different time.");
    }

    let discountPct = 0;
    if (params.couponCode?.trim()) {
      const couponCode = params.couponCode.trim().toUpperCase();
      const couponRow = await db.queryRow<{
        code: string;
        discount_pct: number;
        max_uses: number;
        used_count: number;
        expires_at: Date | null;
        is_active: boolean;
      }>`
        SELECT code, discount_pct, max_uses, used_count, expires_at, is_active
        FROM coupons WHERE code = ${couponCode}
      `;

      if (!couponRow) throw APIError.invalidArgument("Coupon not found");
      if (!couponRow.is_active) throw APIError.invalidArgument("Coupon is inactive");
      if (couponRow.expires_at && couponRow.expires_at < new Date())
        throw APIError.invalidArgument("Coupon has expired");
      if (couponRow.max_uses > 0 && couponRow.used_count >= couponRow.max_uses)
        throw APIError.invalidArgument("Coupon usage limit reached");

      discountPct = couponRow.discount_pct;
    }

    const id = crypto.randomUUID();

    const row = await db.queryRow<BookingRow>`
      INSERT INTO bookings (id, professional_id, patient_name, contact_email, consultation_mode, requested_at, status)
      VALUES (${id}, ${params.professionalId}, ${params.patientName.trim()}, ${params.contactEmail.trim()}, ${params.consultationMode}, ${requestedAt}, 'pending')
      RETURNING *
    `;

    const gross = professional.consultation_fee;
    const discountedAmount = discountPct > 0 ? Math.round(gross * (1 - discountPct / 100)) : gross;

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
          ${discountedAmount},
          ${Math.round(discountedAmount * platformPct)},
          ${Math.round(discountedAmount * doctorPct)}
        )
      `;
    }

    if (params.couponCode?.trim() && discountPct > 0) {
      await db.exec`
        UPDATE coupons SET used_count = used_count + 1 WHERE code = ${params.couponCode.trim().toUpperCase()}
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

    return {
      ...booking,
      grossAmount: gross,
      discountedAmount,
      discountPct,
    };
  }
);
