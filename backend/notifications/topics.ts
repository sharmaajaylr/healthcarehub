import { Topic } from "encore.dev/pubsub";

export type BookingEventType = "created" | "confirmed" | "cancelled" | "reminder";

export interface BookingEvent {
  bookingId: string;
  professionalId: string;
  professionalName: string;
  patientName: string;
  contactEmail: string;
  consultationMode: string;
  requestedAt: string;
  status: string;
  eventType: BookingEventType;
  meetingUrl?: string | null;
}

export const bookingEventsTopic = new Topic<BookingEvent>("booking-events", {
  deliveryGuarantee: "at-least-once",
});
