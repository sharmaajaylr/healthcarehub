import { Subscription } from "encore.dev/pubsub";
import { secret } from "encore.dev/config";
import { bookingEventsTopic, BookingEvent } from "./topics";
import log from "encore.dev/log";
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
  },
});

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
    case "confirmed":
      return `Dear ${event.patientName},\n\nYour appointment with ${event.professionalName} has been confirmed!\n\nDate & Time: ${dateStr}\nMode: ${event.consultationMode}\n\nPlease be ready 5 minutes before your appointment.\n\nThank you,\nHealthCare Hub`;
    case "cancelled":
      return `Dear ${event.patientName},\n\nUnfortunately, your appointment with ${event.professionalName} scheduled for ${dateStr} has been cancelled.\n\nPlease book a new appointment at your convenience.\n\nThank you,\nHealthCare Hub`;
    case "reminder":
      return `Dear ${event.patientName},\n\nThis is a friendly reminder that you have an appointment with ${event.professionalName} scheduled for tomorrow.\n\nDate & Time: ${dateStr}\nMode: ${event.consultationMode}\n\nPlease be ready 5 minutes before your appointment.\n\nThank you,\nHealthCare Hub`;
  }
}
