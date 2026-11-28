import { Subscription } from "encore.dev/pubsub";
import { secret } from "encore.dev/config";
import { bookingEventsTopic, BookingEvent } from "./topics";
import { createNotification } from "./inapp";
import log from "encore.dev/log";
import { db } from "../db";
import { Resend } from "resend";

const resendApiKey = secret("ResendApiKey");

new Subscription(bookingEventsTopic, "send-booking-notification", {
  handler: async (event: BookingEvent) => {
    const subject = getSubject(event);
    const body = getBody(event);

    try {
      const resend = new Resend(resendApiKey());
      await resend.emails.send({
        from: "HealthCare Hub <notifications@healthcarehub.in>",
        to: event.contactEmail,
        subject,
        text: body,
      });
      log.info("booking email sent", { to: event.contactEmail, bookingId: event.bookingId, eventType: event.eventType });
    } catch (err) {
      log.error("failed to send booking email", { error: String(err), to: event.contactEmail, bookingId: event.bookingId });
    }

    try {
      await createInAppNotifications(event);
    } catch (err) {
      log.error("failed to create in-app notification", { error: String(err), bookingId: event.bookingId });
    }
  },
});

async function createInAppNotifications(event: BookingEvent): Promise<void> {
  const patientRow = await db.queryRow<{ id: string }>`
    SELECT id FROM users WHERE email = ${event.contactEmail}
  `;

  const profUserRow = await db.queryRow<{ user_id: string | null }>`
    SELECT user_id FROM professionals WHERE id = ${event.professionalId}
  `;

  const dateStr = new Date(event.requestedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

  if (event.eventType === "created") {
    if (patientRow) {
      await createNotification({
        userId: patientRow.id,
        title: "Booking Request Received",
        message: `Your appointment with ${event.professionalName} on ${dateStr} is pending confirmation.`,
        linkType: "booking",
        linkId: event.bookingId,
      });
    }
    if (profUserRow?.user_id) {
      await createNotification({
        userId: profUserRow.user_id,
        title: "New Booking Request",
        message: `${event.patientName} has requested an appointment on ${dateStr}.`,
        linkType: "booking",
        linkId: event.bookingId,
      });
    }
  } else if (event.eventType === "confirmed") {
    if (patientRow) {
      await createNotification({
        userId: patientRow.id,
        title: "Booking Confirmed",
        message: `Your appointment with ${event.professionalName} on ${dateStr} has been confirmed.`,
        linkType: "booking",
        linkId: event.bookingId,
      });
    }
  } else if (event.eventType === "cancelled") {
    if (patientRow) {
      await createNotification({
        userId: patientRow.id,
        title: "Booking Cancelled",
        message: `Your appointment with ${event.professionalName} on ${dateStr} has been cancelled.`,
        linkType: "booking",
        linkId: event.bookingId,
      });
    }
    if (profUserRow?.user_id) {
      await createNotification({
        userId: profUserRow.user_id,
        title: "Booking Cancelled",
        message: `The appointment with ${event.patientName} on ${dateStr} has been cancelled.`,
        linkType: "booking",
        linkId: event.bookingId,
      });
    }
  }
}

function getSubject(event: BookingEvent): string {
  switch (event.eventType) {
    case "created":
      return `Booking Request Received – ${event.professionalName}`;
    case "confirmed":
      return `Booking Confirmed – ${event.professionalName}`;
    case "cancelled":
      return `Booking Cancelled – ${event.professionalName}`;
    case "reminder":
      return `Reminder: Your appointment with ${event.professionalName} is tomorrow`;
  }
}

function getBody(event: BookingEvent): string {
  const dateStr = new Date(event.requestedAt).toLocaleString("en-IN", {
    dateStyle: "full",
    timeStyle: "short",
  });
  switch (event.eventType) {
    case "created":
      return `Dear ${event.patientName},\n\nYour appointment request with ${event.professionalName} has been received.\n\nDate & Time: ${dateStr}\nMode: ${event.consultationMode}\n\nWe will notify you once it is confirmed.\n\nThank you,\nHealthCare Hub`;
    case "confirmed": {
      const meetingLine = event.consultationMode === "online" && event.meetingUrl
        ? `\nVideo Consultation Link: ${event.meetingUrl}\n`
        : "";
      return `Dear ${event.patientName},\n\nYour appointment with ${event.professionalName} has been confirmed!\n\nDate & Time: ${dateStr}\nMode: ${event.consultationMode}${meetingLine}\nPlease be ready 5 minutes before your appointment.\n\nThank you,\nHealthCare Hub`;
    }
    case "cancelled":
      return `Dear ${event.patientName},\n\nUnfortunately, your appointment with ${event.professionalName} scheduled for ${dateStr} has been cancelled.\n\nPlease book a new appointment at your convenience.\n\nThank you,\nHealthCare Hub`;
    case "reminder":
      return `Dear ${event.patientName},\n\nThis is a friendly reminder that you have an appointment with ${event.professionalName} scheduled for tomorrow.\n\nDate & Time: ${dateStr}\nMode: ${event.consultationMode}\n\nPlease be ready 5 minutes before your appointment.\n\nThank you,\nHealthCare Hub`;
  }
}
