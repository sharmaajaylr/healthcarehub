import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";

export interface AvailabilitySlot {
  id: string;
  professionalId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDurationMins: number;
}

interface AvailabilityRow {
  id: string;
  professional_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration_mins: number;
}

interface GetAvailabilityParams {
  id: string;
}

interface GetAvailabilityResponse {
  slots: AvailabilitySlot[];
}

interface PutAvailabilityParams {
  id: string;
  slots: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    slotDurationMins?: number;
  }[];
}

function rowToSlot(row: AvailabilityRow): AvailabilitySlot {
  return {
    id: row.id,
    professionalId: row.professional_id,
    dayOfWeek: row.day_of_week,
    startTime: row.start_time,
    endTime: row.end_time,
    slotDurationMins: row.slot_duration_mins,
  };
}

export const getAvailability = api<GetAvailabilityParams, GetAvailabilityResponse>(
  { expose: true, method: "GET", path: "/professionals/:id/availability" },
  async ({ id }) => {
    const rows = await db.queryAll<AvailabilityRow>`
      SELECT * FROM doctor_availability WHERE professional_id = ${id} ORDER BY day_of_week ASC, start_time ASC
    `;
    return { slots: rows.map(rowToSlot) };
  }
);

export const putAvailability = api<PutAvailabilityParams, GetAvailabilityResponse>(
  { expose: true, auth: true, method: "PUT", path: "/professionals/:id/availability" },
  async ({ id, slots }) => {
    const authData = getAuthData()!;
    const prof = await db.queryRow<{ user_id: string | null }>`
      SELECT user_id FROM professionals WHERE id = ${id}
    `;
    if (!prof) throw APIError.notFound("professional not found");
    if (prof.user_id !== authData.userID && authData.role !== "admin") {
      throw APIError.permissionDenied("you can only manage your own availability");
    }

    for (const slot of slots) {
      if (slot.dayOfWeek < 0 || slot.dayOfWeek > 6)
        throw APIError.invalidArgument("dayOfWeek must be 0 (Sunday) to 6 (Saturday)");
      if (!slot.startTime.match(/^\d{2}:\d{2}$/))
        throw APIError.invalidArgument("startTime must be in HH:MM format");
      if (!slot.endTime.match(/^\d{2}:\d{2}$/))
        throw APIError.invalidArgument("endTime must be in HH:MM format");
      if (slot.startTime >= slot.endTime)
        throw APIError.invalidArgument("startTime must be before endTime");
    }

    await db.exec`DELETE FROM doctor_availability WHERE professional_id = ${id}`;

    const inserted: AvailabilitySlot[] = [];
    for (const slot of slots) {
      const slotId = crypto.randomUUID();
      const duration = slot.slotDurationMins ?? 30;
      const row = await db.queryRow<AvailabilityRow>`
        INSERT INTO doctor_availability (id, professional_id, day_of_week, start_time, end_time, slot_duration_mins)
        VALUES (${slotId}, ${id}, ${slot.dayOfWeek}, ${slot.startTime}, ${slot.endTime}, ${duration})
        RETURNING *
      `;
      inserted.push(rowToSlot(row!));
    }

    return { slots: inserted };
  }
);
