import { api, APIError } from "encore.dev/api";
import { db } from "../db";
import { ReviewRow, Review, rowToReview } from "./reviewTypes";

interface ListReviewsParams {
  id: string;
}

interface ListReviewsResponse {
  reviews: Review[];
}

export const listReviews = api<ListReviewsParams, ListReviewsResponse>(
  { expose: true, method: "GET", path: "/professionals/:id/reviews" },
  async ({ id }) => {
    const professional = await db.queryRow<{ id: string }>`SELECT id FROM professionals WHERE id = ${id}`;
    if (!professional) throw APIError.notFound(`Professional "${id}" not found`);

    const rows = await db.queryAll<ReviewRow>`
      SELECT * FROM reviews WHERE professional_id = ${id} ORDER BY created_at DESC
    `;

    return { reviews: rows.map(rowToReview) };
  }
);
