import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { Booking, BookingRow, rowToBooking } from "./types";

interface ListBookingsParams {
  contactEmail?: Query<string>;
}

interface ListBookingsResponse {
  bookings: Booking[];
}

export const listBookings = api<ListBookingsParams, ListBookingsResponse>(
  { expose: true, auth: true, method: "GET", path: "/bookings" },
  async ({ contactEmail }) => {
    const authData = getAuthData()!;
    const isAdmin = authData.role === "admin";

    if (!isAdmin) {
      const email = authData.email;
      const rows = await db.queryAll<BookingRow>`
        SELECT * FROM bookings
        WHERE LOWER(contact_email) = LOWER(${email})
        ORDER BY created_at DESC
      `;
      return { bookings: rows.map(rowToBooking) };
    }

    const email = contactEmail ?? null;
    const rows = await db.queryAll<BookingRow>`
      SELECT * FROM bookings
      WHERE (${email}::text IS NULL OR LOWER(contact_email) = LOWER(${email}::text))
      ORDER BY created_at DESC
    `;
    return { bookings: rows.map(rowToBooking) };
  }
);
