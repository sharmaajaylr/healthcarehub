import { api, APIError } from "encore.dev/api";
import { db } from "../db";
import { Professional, rowToProfessional, ProfessionalRow, VALID_AVAILABILITIES, validateEmail } from "./types";

interface UpdateProfessionalParams {
  id: string;
  name?: string;
  title?: string;
  specialty?: string;
  bio?: string;
  location?: string;
  email?: string;
  phone?: string;
  yearsOfExperience?: number;
  languages?: string[];
  availability?: string;
  profileImageUrl?: string;
  tags?: string[];
}

export const updateProfessional = api<UpdateProfessionalParams, Professional>(
  { expose: true, method: "PUT", path: "/professionals/:id" },
  async ({ id, ...fields }) => {
    if (fields.name !== undefined && !fields.name.trim())
      throw APIError.invalidArgument("name must not be empty");
    if (fields.title !== undefined && !fields.title.trim())
      throw APIError.invalidArgument("title must not be empty");
    if (fields.specialty !== undefined && !fields.specialty.trim())
      throw APIError.invalidArgument("specialty must not be empty");
    if (fields.email !== undefined) {
      if (!fields.email.trim()) throw APIError.invalidArgument("email must not be empty");
      if (!validateEmail(fields.email)) throw APIError.invalidArgument("email must be a valid email address");
    }
    if (fields.yearsOfExperience !== undefined && (!Number.isInteger(fields.yearsOfExperience) || fields.yearsOfExperience < 0))
      throw APIError.invalidArgument("yearsOfExperience must be a non-negative integer");
    if (fields.availability !== undefined && !(VALID_AVAILABILITIES as string[]).includes(fields.availability))
      throw APIError.invalidArgument(`availability must be one of: ${VALID_AVAILABILITIES.join(", ")}`);

    const existing = await db.queryRow<ProfessionalRow>`
      SELECT * FROM professionals WHERE id = ${id}
    `;
    if (!existing) {
      throw APIError.notFound(`Professional with id "${id}" not found`);
    }

    const name = fields.name ?? existing.name;
    const title = fields.title ?? existing.title;
    const specialty = fields.specialty ?? existing.specialty;
    const bio = fields.bio ?? existing.bio;
    const location = fields.location ?? existing.location;
    const email = fields.email ?? existing.email;
    const phone = fields.phone ?? existing.phone;
    const yearsOfExperience = fields.yearsOfExperience ?? existing.years_of_experience;
    const languages = fields.languages ? JSON.stringify(fields.languages) : existing.languages;
    const availability = fields.availability ?? existing.availability;
    const profileImageUrl = fields.profileImageUrl ?? existing.profile_image_url;
    const tags = fields.tags ? JSON.stringify(fields.tags) : existing.tags;

    const row = await db.queryRow<ProfessionalRow>`
      UPDATE professionals
      SET
        name = ${name},
        title = ${title},
        specialty = ${specialty},
        bio = ${bio},
        location = ${location},
        email = ${email},
        phone = ${phone},
        years_of_experience = ${yearsOfExperience},
        languages = ${languages},
        availability = ${availability},
        profile_image_url = ${profileImageUrl},
        tags = ${tags}
      WHERE id = ${id}
      RETURNING *
    `;

    return rowToProfessional(row!);
  }
);
