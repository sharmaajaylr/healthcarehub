import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { db } from "../db";
import { Booking, BookingRow, rowToBooking } from "./types";

interface ListBookingsParams {
  contactEmail?: Query<string>;
}

interface ListBookingsResponse {
  bookings: Booking[];
}

export const listBookings = api<ListBookingsParams, ListBookingsResponse>(
  { expose: true, method: "GET", path: "/bookings" },
  async ({ contactEmail }) => {
    const email = contactEmail ?? null;

    const rows = await db.queryAll<BookingRow>`
      SELECT * FROM bookings
      WHERE (${email}::text IS NULL OR LOWER(contact_email) = LOWER(${email}::text))
      ORDER BY created_at DESC
    `;

    return { bookings: rows.map(rowToBooking) };
  }
);
