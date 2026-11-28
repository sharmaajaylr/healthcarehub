import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { Booking, BookingRow, rowToBooking } from "./types";

interface ListBookingsParams {
  id: string;
}

interface ListBookingsResponse {
  bookings: Booking[];
}

export const listBookingsByProfessional = api<ListBookingsParams, ListBookingsResponse>(
  { expose: true, auth: true, method: "GET", path: "/professionals/:id/bookings" },
  async ({ id }) => {
    const authData = getAuthData()!;

    const professional = await db.queryRow<{ id: string; user_id: string | null }>`
      SELECT id, user_id FROM professionals WHERE id = ${id}
    `;
    if (!professional) throw APIError.notFound(`Professional "${id}" not found`);

    const isAdmin = authData.role === "admin";
    const isLinkedProfessional = professional.user_id === authData.userID;

    if (!isAdmin && !isLinkedProfessional) {
      throw APIError.permissionDenied("only the linked doctor or admin can view this professional's bookings");
    }

    const rows = await db.queryAll<BookingRow>`
      SELECT * FROM bookings WHERE professional_id = ${id} ORDER BY created_at DESC
    `;

    return { bookings: rows.map(rowToBooking) };
  }
);
