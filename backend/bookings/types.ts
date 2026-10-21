export type BookingStatus = "pending" | "confirmed" | "cancelled";
export type ConsultationMode = "online" | "in-clinic";

export interface Booking {
  id: string;
  professionalId: string;
  patientName: string;
  contactEmail: string;
  consultationMode: ConsultationMode;
  requestedAt: string;
  status: BookingStatus;
  createdAt: string;
}

export interface BookingRow {
  id: string;
  professional_id: string;
  patient_name: string;
  contact_email: string;
  consultation_mode: string;
  requested_at: Date;
  status: string;
  created_at: Date;
}

export function rowToBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    professionalId: row.professional_id,
    patientName: row.patient_name,
    contactEmail: row.contact_email,
    consultationMode: row.consultation_mode as ConsultationMode,
    requestedAt: row.requested_at.toISOString(),
    status: row.status as BookingStatus,
    createdAt: row.created_at.toISOString(),
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function validateEmail(email: string): boolean {
  return EMAIL_RE.test(email);
}

export const VALID_MODES: ConsultationMode[] = ["online", "in-clinic"];
export const VALID_STATUSES: BookingStatus[] = ["pending", "confirmed", "cancelled"];
