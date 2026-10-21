import { api, APIError } from "encore.dev/api";
import { db } from "../db";
import { Booking, BookingRow, rowToBooking } from "./types";

interface ListBookingsParams {
  id: string;
}

interface ListBookingsResponse {
  bookings: Booking[];
}

export const listBookingsByProfessional = api<ListBookingsParams, ListBookingsResponse>(
  { expose: true, method: "GET", path: "/professionals/:id/bookings" },
  async ({ id }) => {
    const professional = await db.queryRow<{ id: string }>`SELECT id FROM professionals WHERE id = ${id}`;
    if (!professional) throw APIError.notFound(`Professional "${id}" not found`);

    const rows = await db.queryAll<BookingRow>`
      SELECT * FROM bookings WHERE professional_id = ${id} ORDER BY created_at DESC
    `;

    return { bookings: rows.map(rowToBooking) };
  }
);
