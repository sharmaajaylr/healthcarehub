export interface ReviewRow {
  id: string;
  professional_id: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at: Date;
  is_verified: boolean;
  booking_id: string | null;
}

export interface Review {
  id: string;
  professionalId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  isVerified: boolean;
  bookingId: string | null;
}

export function rowToReview(row: ReviewRow): Review {
  return {
    id: row.id,
    professionalId: row.professional_id,
    reviewerName: row.reviewer_name,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at.toISOString(),
    isVerified: row.is_verified,
    bookingId: row.booking_id,
  };
}
