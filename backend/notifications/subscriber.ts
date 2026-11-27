import { Subscription } from "encore.dev/pubsub";
import { bookingEventsTopic, BookingEvent } from "./topics";
import log from "encore.dev/log";

new Subscription(bookingEventsTopic, "send-booking-notification", {
  handler: async (event: BookingEvent) => {
    const subject = getSubject(event);
    const body = getBody(event);
    log.info("booking notification", {
      to: event.contactEmail,
      subject,
      body,
      bookingId: event.bookingId,
      eventType: event.eventType,
    });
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
  }
}
