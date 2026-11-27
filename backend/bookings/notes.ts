import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";

interface ConsultationNoteRow {
  id: string;
  booking_id: string;
  professional_id: string;
  patient_email: string;
  notes: string;
  created_at: Date;
}

export interface ConsultationNote {
  id: string;
  bookingId: string;
  professionalId: string;
  patientEmail: string;
  notes: string;
  createdAt: string;
}

function rowToNote(row: ConsultationNoteRow): ConsultationNote {
  return {
    id: row.id,
    bookingId: row.booking_id,
    professionalId: row.professional_id,
    patientEmail: row.patient_email,
    notes: row.notes,
    createdAt: row.created_at.toISOString(),
  };
}

interface CreateNoteParams {
  id: string;
  notes: string;
}

export const createNote = api<CreateNoteParams, ConsultationNote>(
  { expose: true, auth: true, method: "POST", path: "/bookings/:id/notes" },
  async ({ id, notes }) => {
    const authData = getAuthData()!;

    const booking = await db.queryRow<{
      id: string;
      professional_id: string;
      contact_email: string;
      status: string;
      professional_user_id: string | null;
    }>`
      SELECT b.id, b.professional_id, b.contact_email, b.status, p.user_id AS professional_user_id
      FROM bookings b
      JOIN professionals p ON b.professional_id = p.id
      WHERE b.id = ${id}
    `;
    if (!booking) throw APIError.notFound(`Booking "${id}" not found`);

    if (booking.professional_user_id !== authData.userID && authData.role !== "admin") {
      throw APIError.permissionDenied("only the linked doctor or admin can add notes");
    }

    const noteId = crypto.randomUUID();
    const row = await db.queryRow<ConsultationNoteRow>`
      INSERT INTO consultation_notes (id, booking_id, professional_id, patient_email, notes)
      VALUES (${noteId}, ${id}, ${booking.professional_id}, ${booking.contact_email}, ${notes.trim()})
      ON CONFLICT (booking_id) DO UPDATE SET notes = EXCLUDED.notes
      RETURNING *
    `;

    return rowToNote(row!);
  }
);

interface GetNoteParams {
  id: string;
}

export const getNote = api<GetNoteParams, ConsultationNote>(
  { expose: true, method: "GET", path: "/bookings/:id/notes" },
  async ({ id }) => {
    const row = await db.queryRow<ConsultationNoteRow>`
      SELECT * FROM consultation_notes WHERE booking_id = ${id}
    `;
    if (!row) throw APIError.notFound("no notes found for this booking");
    return rowToNote(row);
  }
);
