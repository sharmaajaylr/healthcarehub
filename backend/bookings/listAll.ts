import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { Booking, BookingRow, rowToBooking } from "./types";

interface ListAllBookingsResponse {
  bookings: Booking[];
}

export const listAllBookings = api<void, ListAllBookingsResponse>(
  { expose: true, auth: true, method: "GET", path: "/bookings/all" },
  async () => {
    const authData = getAuthData()!;
    if (authData.role !== "admin") throw APIError.permissionDenied("admin access required");

    const rows = await db.queryAll<BookingRow>`
      SELECT * FROM bookings ORDER BY created_at DESC
    `;
    return { bookings: rows.map(rowToBooking) };
  }
);
