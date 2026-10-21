import { api, APIError } from "encore.dev/api";
import { db } from "../db";
import { Booking, BookingRow, rowToBooking } from "./types";

interface GetBookingParams {
  id: string;
}

export const getBooking = api<GetBookingParams, Booking>(
  { expose: true, method: "GET", path: "/bookings/:id" },
  async ({ id }) => {
    const row = await db.queryRow<BookingRow>`SELECT * FROM bookings WHERE id = ${id}`;
    if (!row) throw APIError.notFound(`Booking "${id}" not found`);
    return rowToBooking(row);
  }
);
