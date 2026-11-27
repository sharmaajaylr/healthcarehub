import { api } from "encore.dev/api";
import { CronJob } from "encore.dev/cron";
import { db } from "../db";
import { bookingEventsTopic } from "./topics";
import log from "encore.dev/log";

interface BookingReminderRow {
  id: string;
  professional_id: string;
  patient_name: string;
  contact_email: string;
  consultation_mode: string;
  requested_at: Date;
  status: string;
  professional_name: string;
}

export const sendBookingReminders = api({}, async (): Promise<void> => {
  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const rows = await db.queryAll<BookingReminderRow>`
    SELECT b.id, b.professional_id, b.patient_name, b.contact_email,
           b.consultation_mode, b.requested_at, b.status,
           p.name AS professional_name
    FROM bookings b
    JOIN professionals p ON b.professional_id = p.id
    WHERE b.status = 'confirmed'
      AND b.requested_at > ${now}
      AND b.requested_at <= ${in24h}
  `;

  log.info("sending booking reminders", { count: rows.length });

  for (const row of rows) {
    await bookingEventsTopic.publish({
      bookingId: row.id,
      professionalId: row.professional_id,
      professionalName: row.professional_name,
      patientName: row.patient_name,
      contactEmail: row.contact_email,
      consultationMode: row.consultation_mode,
      requestedAt: row.requested_at.toISOString(),
      status: row.status,
      eventType: "reminder",
    });
  }
});

const _reminderCron = new CronJob("daily-booking-reminders", {
  title: "Send 24-hour appointment reminders",
  every: "24h",
  endpoint: sendBookingReminders,
});
