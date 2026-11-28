import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";

interface MessageRow {
  id: string;
  booking_id: string;
  sender_id: string;
  sender_role: string;
  message: string;
  created_at: Date;
}

export interface BookingMessage {
  id: string;
  bookingId: string;
  senderId: string;
  senderRole: string;
  message: string;
  createdAt: string;
}

function rowToMessage(row: MessageRow): BookingMessage {
  return {
    id: row.id,
    bookingId: row.booking_id,
    senderId: row.sender_id,
    senderRole: row.sender_role,
    message: row.message,
    createdAt: row.created_at.toISOString(),
  };
}

async function assertAccess(bookingId: string, userID: string, email: string, role: string): Promise<void> {
  const booking = await db.queryRow<{
    contact_email: string;
    professional_user_id: string | null;
  }>`
    SELECT b.contact_email, p.user_id AS professional_user_id
    FROM bookings b
    LEFT JOIN professionals p ON b.professional_id = p.id
    WHERE b.id = ${bookingId}
  `;
  if (!booking) throw APIError.notFound(`Booking "${bookingId}" not found`);

  const isAdmin = role === "admin";
  const isLinkedProfessional = booking.professional_user_id === userID;
  const isPatient = booking.contact_email.toLowerCase() === email.toLowerCase();

  if (!isAdmin && !isLinkedProfessional && !isPatient) {
    throw APIError.permissionDenied("not authorized to access messages for this booking");
  }
}

interface SendMessageParams {
  id: string;
  message: string;
}

export const sendMessage = api<SendMessageParams, BookingMessage>(
  { expose: true, auth: true, method: "POST", path: "/bookings/:id/messages" },
  async ({ id, message }) => {
    const authData = getAuthData()!;
    if (!message.trim()) throw APIError.invalidArgument("message must not be empty");

    await assertAccess(id, authData.userID, authData.email, authData.role);

    const msgId = crypto.randomUUID();
    const row = await db.queryRow<MessageRow>`
      INSERT INTO booking_messages (id, booking_id, sender_id, sender_role, message)
      VALUES (${msgId}, ${id}, ${authData.userID}, ${authData.role}, ${message.trim()})
      RETURNING *
    `;

    return rowToMessage(row!);
  }
);

interface ListMessagesParams {
  id: string;
}

interface ListMessagesResponse {
  messages: BookingMessage[];
}

export const listMessages = api<ListMessagesParams, ListMessagesResponse>(
  { expose: true, auth: true, method: "GET", path: "/bookings/:id/messages" },
  async ({ id }) => {
    const authData = getAuthData()!;

    await assertAccess(id, authData.userID, authData.email, authData.role);

    const rows = await db.queryAll<MessageRow>`
      SELECT * FROM booking_messages WHERE booking_id = ${id} ORDER BY created_at ASC
    `;

    return { messages: rows.map(rowToMessage) };
  }
);
