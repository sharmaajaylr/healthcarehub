import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";
import { ReviewRow, Review, rowToReview } from "./reviewTypes";

interface CreateReviewParams {
  id: string;
  reviewerName: string;
  rating: number;
  comment?: string;
  bookingId?: string;
}

export const createReview = api<CreateReviewParams, Review>(
  { expose: true, method: "POST", path: "/professionals/:id/reviews" },
  async ({ id, reviewerName, rating, comment, bookingId }) => {
    if (!reviewerName.trim()) throw APIError.invalidArgument("reviewerName must not be empty");
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      throw APIError.invalidArgument("rating must be an integer between 1 and 5");

    const professional = await db.queryRow<{ id: string }>`SELECT id FROM professionals WHERE id = ${id}`;
    if (!professional) throw APIError.notFound(`Professional "${id}" not found`);

    let isVerified = false;
    let verifiedBookingId: string | null = null;

    if (bookingId) {
      const authData = getAuthData();
      const reviewerEmail = authData?.email ?? "";

      const booking = await db.queryRow<{
        id: string;
        contact_email: string;
        status: string;
        professional_id: string;
      }>`
        SELECT id, contact_email, status, professional_id FROM bookings WHERE id = ${bookingId}
      `;

      if (
        booking &&
        booking.professional_id === id &&
        booking.status === "confirmed" &&
        booking.contact_email.toLowerCase() === reviewerEmail.toLowerCase()
      ) {
        isVerified = true;
        verifiedBookingId = bookingId;
      }
    }

    const reviewId = crypto.randomUUID();
    const safeComment = comment?.trim() ?? "";

    const row = await db.queryRow<ReviewRow>`
      INSERT INTO reviews (id, professional_id, reviewer_name, rating, comment, is_verified, booking_id)
      VALUES (${reviewId}, ${id}, ${reviewerName.trim()}, ${rating}, ${safeComment}, ${isVerified}, ${verifiedBookingId})
      RETURNING *
    `;

    return rowToReview(row!);
  }
);
