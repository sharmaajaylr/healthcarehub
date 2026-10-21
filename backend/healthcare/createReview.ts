import { api, APIError } from "encore.dev/api";
import { db } from "../db";

interface ReviewRow {
  id: string;
  professional_id: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at: Date;
}

export interface Review {
  id: string;
  professionalId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

function rowToReview(row: ReviewRow): Review {
  return {
    id: row.id,
    professionalId: row.professional_id,
    reviewerName: row.reviewer_name,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at.toISOString(),
  };
}

interface CreateReviewParams {
  id: string;
  reviewerName: string;
  rating: number;
  comment?: string;
}

export const createReview = api<CreateReviewParams, Review>(
  { expose: true, method: "POST", path: "/professionals/:id/reviews" },
  async ({ id, reviewerName, rating, comment }) => {
    if (!reviewerName.trim()) throw APIError.invalidArgument("reviewerName must not be empty");
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      throw APIError.invalidArgument("rating must be an integer between 1 and 5");

    const professional = await db.queryRow<{ id: string }>`SELECT id FROM professionals WHERE id = ${id}`;
    if (!professional) throw APIError.notFound(`Professional "${id}" not found`);

    const reviewId = `rv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const safeComment = comment?.trim() ?? "";

    const row = await db.queryRow<ReviewRow>`
      INSERT INTO reviews (id, professional_id, reviewer_name, rating, comment)
      VALUES (${reviewId}, ${id}, ${reviewerName.trim()}, ${rating}, ${safeComment})
      RETURNING *
    `;

    return rowToReview(row!);
  }
);
