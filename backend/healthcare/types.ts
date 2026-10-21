export interface Professional {
  id: string;
  name: string;
  title: string;
  specialty: string;
  bio: string;
  location: string;
  email: string;
  phone: string;
  yearsOfExperience: number;
  languages: string[];
  availability: string;
  profileImageUrl: string;
  tags: string[];
  createdAt: string;
  rating: number;
  reviewCount: number;
  consultationFee: number;
  consultationModes: string[];
}

export interface ProfessionalRow {
  id: string;
  name: string;
  title: string;
  specialty: string;
  bio: string;
  location: string;
  email: string;
  phone: string;
  years_of_experience: number;
  languages: string;
  availability: string;
  profile_image_url: string;
  tags: string;
  created_at: Date;
  rating: number;
  review_count: number;
  consultation_fee: number;
  consultation_modes: string;
}

export function rowToProfessional(row: ProfessionalRow): Professional {
  return {
    id: row.id,
    name: row.name,
    title: row.title,
    specialty: row.specialty,
    bio: row.bio,
    location: row.location,
    email: row.email,
    phone: row.phone,
    yearsOfExperience: row.years_of_experience,
    languages: JSON.parse(row.languages),
    availability: row.availability,
    profileImageUrl: row.profile_image_url,
    tags: JSON.parse(row.tags),
    createdAt: row.created_at.toISOString(),
    rating: row.rating,
    reviewCount: row.review_count,
    consultationFee: row.consultation_fee,
    consultationModes: JSON.parse(row.consultation_modes),
  };
}
