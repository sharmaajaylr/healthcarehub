import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { Bucket } from "encore.dev/storage/objects";
import { db } from "../db";

export const healthRecordsBucket = new Bucket("health-records", { public: false });

interface HealthRecordRow {
  id: string;
  user_id: string;
  booking_id: string | null;
  file_name: string;
  file_url: string;
  record_type: string;
  created_at: Date;
}

export interface HealthRecord {
  id: string;
  userId: string;
  bookingId: string | null;
  fileName: string;
  fileUrl: string;
  recordType: string;
  createdAt: string;
}

function rowToRecord(row: HealthRecordRow): HealthRecord {
  return {
    id: row.id,
    userId: row.user_id,
    bookingId: row.booking_id,
    fileName: row.file_name,
    fileUrl: row.file_url,
    recordType: row.record_type,
    createdAt: row.created_at.toISOString(),
  };
}

interface UploadRecordParams {
  fileName: string;
  recordType: string;
  bookingId?: string;
  fileData: string;
  contentType?: string;
}

interface UploadRecordResponse {
  record: HealthRecord;
}

export const uploadHealthRecord = api<UploadRecordParams, UploadRecordResponse>(
  { expose: true, auth: true, method: "POST", path: "/patients/records" },
  async ({ fileName, recordType, bookingId, fileData, contentType }) => {
    const authData = getAuthData()!;

    if (!fileName.trim()) throw APIError.invalidArgument("fileName must not be empty");
    if (!recordType.trim()) throw APIError.invalidArgument("recordType must not be empty");
    if (!fileData) throw APIError.invalidArgument("fileData must not be empty");

    const VALID_TYPES = ["lab_report", "prescription", "imaging", "discharge_summary", "other"];
    if (!VALID_TYPES.includes(recordType)) {
      throw APIError.invalidArgument(`recordType must be one of: ${VALID_TYPES.join(", ")}`);
    }

    if (bookingId) {
      const booking = await db.queryRow<{ id: string; contact_email: string }>`
        SELECT id, contact_email FROM bookings WHERE id = ${bookingId}
      `;
      if (!booking) throw APIError.notFound(`Booking "${bookingId}" not found`);
    }

    const id = crypto.randomUUID();
    const objectName = `${authData.userID}/${id}/${fileName}`;

    const buffer = Buffer.from(fileData, "base64");
    await healthRecordsBucket.upload(objectName, buffer, {
      contentType: contentType ?? "application/octet-stream",
    });

    const { url } = await healthRecordsBucket.signedDownloadUrl(objectName, { ttl: 60 * 60 * 24 * 7 });

    const row = await db.queryRow<HealthRecordRow>`
      INSERT INTO health_records (id, user_id, booking_id, file_name, file_url, record_type)
      VALUES (${id}, ${authData.userID}, ${bookingId ?? null}, ${fileName.trim()}, ${objectName}, ${recordType})
      RETURNING *
    `;

    return { record: { ...rowToRecord(row!), fileUrl: url } };
  }
);

interface ListRecordsResponse {
  records: HealthRecord[];
}

export const listMyHealthRecords = api<void, ListRecordsResponse>(
  { expose: true, auth: true, method: "GET", path: "/patients/records" },
  async () => {
    const authData = getAuthData()!;

    const rows = await db.queryAll<HealthRecordRow>`
      SELECT * FROM health_records WHERE user_id = ${authData.userID} ORDER BY created_at DESC
    `;

    const records = await Promise.all(
      rows.map(async (row) => {
        try {
          const { url } = await healthRecordsBucket.signedDownloadUrl(row.file_url, { ttl: 60 * 60 * 24 });
          return { ...rowToRecord(row), fileUrl: url };
        } catch {
          return rowToRecord(row);
        }
      })
    );

    return { records };
  }
);

interface GetBookingRecordsParams {
  id: string;
}

export const getBookingRecords = api<GetBookingRecordsParams, ListRecordsResponse>(
  { expose: true, auth: true, method: "GET", path: "/bookings/:id/records" },
  async ({ id }) => {
    const authData = getAuthData()!;

    const booking = await db.queryRow<{
      id: string;
      professional_user_id: string | null;
      contact_email: string;
    }>`
      SELECT b.id, b.contact_email, p.user_id AS professional_user_id
      FROM bookings b
      JOIN professionals p ON b.professional_id = p.id
      WHERE b.id = ${id}
    `;
    if (!booking) throw APIError.notFound(`Booking "${id}" not found`);

    const isDoctor = booking.professional_user_id === authData.userID;
    const isAdmin = authData.role === "admin";

    if (!isDoctor && !isAdmin) {
      throw APIError.permissionDenied("only the linked doctor or admin can view booking records");
    }

    const rows = await db.queryAll<HealthRecordRow>`
      SELECT * FROM health_records WHERE booking_id = ${id} ORDER BY created_at DESC
    `;

    const records = await Promise.all(
      rows.map(async (row) => {
        try {
          const { url } = await healthRecordsBucket.signedDownloadUrl(row.file_url, { ttl: 60 * 60 * 24 });
          return { ...rowToRecord(row), fileUrl: url };
        } catch {
          return rowToRecord(row);
        }
      })
    );

    return { records };
  }
);
