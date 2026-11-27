import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";

interface NotificationRow {
  id: string;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: Date;
  link_type: string | null;
  link_id: string | null;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  linkType: string | null;
  linkId: string | null;
}

function rowToNotification(row: NotificationRow): Notification {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    message: row.message,
    isRead: row.is_read,
    createdAt: row.created_at.toISOString(),
    linkType: row.link_type,
    linkId: row.link_id,
  };
}

interface ListNotificationsResponse {
  notifications: Notification[];
  unreadCount: number;
}

export const listMyNotifications = api<void, ListNotificationsResponse>(
  { expose: true, auth: true, method: "GET", path: "/notifications/mine" },
  async () => {
    const authData = getAuthData()!;

    const rows = await db.queryAll<NotificationRow>`
      SELECT * FROM notifications WHERE user_id = ${authData.userID}
      ORDER BY created_at DESC
      LIMIT 50
    `;

    const notifications = rows.map(rowToNotification);
    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return { notifications, unreadCount };
  }
);

interface MarkReadParams {
  id: string;
}

export const markNotificationRead = api<MarkReadParams, Notification>(
  { expose: true, auth: true, method: "POST", path: "/notifications/:id/read" },
  async ({ id }) => {
    const authData = getAuthData()!;

    const row = await db.queryRow<NotificationRow>`
      UPDATE notifications
      SET is_read = TRUE
      WHERE id = ${id} AND user_id = ${authData.userID}
      RETURNING *
    `;
    if (!row) throw APIError.notFound("Notification not found or not owned by user");

    return rowToNotification(row);
  }
);

export async function createNotification(params: {
  userId: string;
  title: string;
  message: string;
  linkType?: string;
  linkId?: string;
}): Promise<void> {
  const id = crypto.randomUUID();
  await db.exec`
    INSERT INTO notifications (id, user_id, title, message, link_type, link_id)
    VALUES (${id}, ${params.userId}, ${params.title}, ${params.message}, ${params.linkType ?? null}, ${params.linkId ?? null})
  `;
}
