import { api, APIError, Query } from "encore.dev/api";
import { db } from "../db";

interface GetSlotsParams {
  id: string;
  date: Query<string>;
}

export interface TimeSlot {
  time: string;
  isoDateTime: string;
  available: boolean;
}

interface GetSlotsResponse {
  date: string;
  slots: TimeSlot[];
}

interface AvailabilityRow {
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration_mins: number;
}

interface BookingRow {
  requested_at: Date;
}

export const getProfessionalSlots = api<GetSlotsParams, GetSlotsResponse>(
  { expose: true, method: "GET", path: "/professionals/:id/slots" },
  async ({ id, date }) => {
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw APIError.invalidArgument("date must be in YYYY-MM-DD format");
    }

    const prof = await db.queryRow<{ id: string }>`SELECT id FROM professionals WHERE id = ${id}`;
    if (!prof) throw APIError.notFound(`Professional "${id}" not found`);

    const parsedDate = new Date(`${date}T00:00:00`);
    if (isNaN(parsedDate.getTime())) throw APIError.invalidArgument("date is not a valid date");

    const dow = parsedDate.getDay();

    const availRows = await db.queryAll<AvailabilityRow>`
      SELECT day_of_week, start_time, end_time, slot_duration_mins
      FROM doctor_availability
      WHERE professional_id = ${id} AND day_of_week = ${dow}
      ORDER BY start_time ASC
    `;

    const generatedTimes: string[] = [];
    for (const avail of availRows) {
      const [sh, sm] = avail.start_time.split(":").map(Number);
      const [eh, em] = avail.end_time.split(":").map(Number);
      const startMins = sh * 60 + sm;
      const endMins = eh * 60 + em;
      const dur = avail.slot_duration_mins;
      for (let m = startMins; m + dur <= endMins; m += dur) {
        const h = Math.floor(m / 60).toString().padStart(2, "0");
        const min = (m % 60).toString().padStart(2, "0");
        generatedTimes.push(`${h}:${min}`);
      }
    }

    if (generatedTimes.length === 0) {
      return { date, slots: [] };
    }

    const dayStart = new Date(`${date}T00:00:00.000Z`);
    const dayEnd = new Date(`${date}T23:59:59.999Z`);

    const confirmedBookings = await db.queryAll<BookingRow>`
      SELECT requested_at FROM bookings
      WHERE professional_id = ${id}
        AND status IN ('pending', 'confirmed')
        AND requested_at >= ${dayStart}
        AND requested_at <= ${dayEnd}
    `;

    const bookedMinutes = new Set<number>();
    for (const b of confirmedBookings) {
      const dt = new Date(b.requested_at);
      const totalMins = dt.getHours() * 60 + dt.getMinutes();
      bookedMinutes.add(totalMins);
    }

    const now = new Date();
    const slots: TimeSlot[] = generatedTimes.map((time) => {
      const [h, m] = time.split(":").map(Number);
      const totalMins = h * 60 + m;
      const isoDateTime = new Date(`${date}T${time}:00`).toISOString();
      const slotDate = new Date(isoDateTime);
      const isPast = slotDate <= now;
      const isBooked = bookedMinutes.has(totalMins);
      return {
        time,
        isoDateTime,
        available: !isPast && !isBooked,
      };
    });

    return { date, slots };
  }
);
