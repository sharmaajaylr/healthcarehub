import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";

interface PrescriptionRow {
  id: string;
  booking_id: string;
  professional_id: string;
  patient_name: string;
  medicine_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string | null;
  created_at: Date;
}

export interface Prescription {
  id: string;
  bookingId: string;
  professionalId: string;
  patientName: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string | null;
  createdAt: string;
}

function rowToPrescription(row: PrescriptionRow): Prescription {
  return {
    id: row.id,
    bookingId: row.booking_id,
    professionalId: row.professional_id,
    patientName: row.patient_name,
    medicineName: row.medicine_name,
    dosage: row.dosage,
    frequency: row.frequency,
    duration: row.duration,
    instructions: row.instructions ?? null,
    createdAt: row.created_at.toISOString(),
  };
}

interface CreatePrescriptionParams {
  id: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export const createPrescription = api<CreatePrescriptionParams, Prescription>(
  { expose: true, auth: true, method: "POST", path: "/bookings/:id/prescription" },
  async ({ id, medicineName, dosage, frequency, duration, instructions }) => {
    const authData = getAuthData()!;

    if (!medicineName.trim()) throw APIError.invalidArgument("medicineName must not be empty");
    if (!dosage.trim()) throw APIError.invalidArgument("dosage must not be empty");
    if (!frequency.trim()) throw APIError.invalidArgument("frequency must not be empty");
    if (!duration.trim()) throw APIError.invalidArgument("duration must not be empty");

    const booking = await db.queryRow<{
      id: string;
      professional_id: string;
      patient_name: string;
      professional_user_id: string | null;
    }>`
      SELECT b.id, b.professional_id, b.patient_name, p.user_id AS professional_user_id
      FROM bookings b
      JOIN professionals p ON b.professional_id = p.id
      WHERE b.id = ${id}
    `;
    if (!booking) throw APIError.notFound(`Booking "${id}" not found`);

    if (booking.professional_user_id !== authData.userID && authData.role !== "admin") {
      throw APIError.permissionDenied("only the linked doctor or admin can create a prescription");
    }

    const prescriptionId = crypto.randomUUID();
    const row = await db.queryRow<PrescriptionRow>`
      INSERT INTO prescriptions (id, booking_id, professional_id, patient_name, medicine_name, dosage, frequency, duration, instructions)
      VALUES (
        ${prescriptionId}, ${id}, ${booking.professional_id}, ${booking.patient_name},
        ${medicineName.trim()}, ${dosage.trim()}, ${frequency.trim()}, ${duration.trim()},
        ${instructions?.trim() ?? null}
      )
      ON CONFLICT (booking_id) DO UPDATE SET
        medicine_name = EXCLUDED.medicine_name,
        dosage = EXCLUDED.dosage,
        frequency = EXCLUDED.frequency,
        duration = EXCLUDED.duration,
        instructions = EXCLUDED.instructions
      RETURNING *
    `;

    return rowToPrescription(row!);
  }
);

interface GetPrescriptionParams {
  id: string;
}

export const getPrescription = api<GetPrescriptionParams, Prescription>(
  { expose: true, auth: true, method: "GET", path: "/bookings/:id/prescription" },
  async ({ id }) => {
    const authData = getAuthData()!;

    const booking = await db.queryRow<{
      contact_email: string;
      professional_user_id: string | null;
    }>`
      SELECT b.contact_email, p.user_id AS professional_user_id
      FROM bookings b
      LEFT JOIN professionals p ON b.professional_id = p.id
      WHERE b.id = ${id}
    `;
    if (!booking) throw APIError.notFound(`Booking "${id}" not found`);

    const isAdmin = authData.role === "admin";
    const isLinkedProfessional = booking.professional_user_id === authData.userID;
    const isPatient = booking.contact_email.toLowerCase() === authData.email.toLowerCase();

    if (!isAdmin && !isLinkedProfessional && !isPatient) {
      throw APIError.permissionDenied("not authorized to view this prescription");
    }

    const row = await db.queryRow<PrescriptionRow>`
      SELECT * FROM prescriptions WHERE booking_id = ${id}
    `;
    if (!row) throw APIError.notFound("no prescription found for this booking");

    return rowToPrescription(row);
  }
);
