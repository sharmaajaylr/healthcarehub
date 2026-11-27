export interface ReviewRow {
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

export function rowToReview(row: ReviewRow): Review {
  return {
    id: row.id,
    professionalId: row.professional_id,
    reviewerName: row.reviewer_name,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at.toISOString(),
  };
}
