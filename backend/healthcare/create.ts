import { api, APIError } from "encore.dev/api";
import { randomUUID } from "crypto";
import { db } from "../db";
import { Professional, rowToProfessional, ProfessionalRow, VALID_AVAILABILITIES, validateEmail } from "./types";

interface CreateProfessionalParams {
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
  profileImageUrl?: string;
  tags?: string[];
  consultationFee?: number;
  consultationModes?: string[];
}

export const createProfessional = api<CreateProfessionalParams, Professional>(
  { expose: true, method: "POST", path: "/professionals" },
  async (params) => {
    if (!params.name.trim()) throw APIError.invalidArgument("name is required");
    if (!params.title.trim()) throw APIError.invalidArgument("title is required");
    if (!params.specialty.trim()) throw APIError.invalidArgument("specialty is required");
    if (!params.email.trim()) throw APIError.invalidArgument("email is required");
    if (!validateEmail(params.email)) throw APIError.invalidArgument("email must be a valid email address");
    if (!Number.isInteger(params.yearsOfExperience) || params.yearsOfExperience < 0)
      throw APIError.invalidArgument("yearsOfExperience must be a non-negative integer");
    if (!(VALID_AVAILABILITIES as string[]).includes(params.availability))
      throw APIError.invalidArgument(`availability must be one of: ${VALID_AVAILABILITIES.join(", ")}`);

    const id = randomUUID();
    const languages = JSON.stringify(params.languages ?? []);
    const tags = JSON.stringify(params.tags ?? []);
    const profileImageUrl = params.profileImageUrl ?? "";
    const consultationFee = params.consultationFee ?? 500;
    const consultationModes = JSON.stringify(params.consultationModes ?? ["online", "in-clinic"]);

    const row = await db.queryRow<ProfessionalRow>`
      INSERT INTO professionals (id, name, title, specialty, bio, location, email, phone, years_of_experience, languages, availability, profile_image_url, tags, consultation_fee, consultation_modes)
      VALUES (
        ${id}, ${params.name}, ${params.title}, ${params.specialty}, ${params.bio},
        ${params.location}, ${params.email}, ${params.phone}, ${params.yearsOfExperience},
        ${languages}, ${params.availability}, ${profileImageUrl}, ${tags},
        ${consultationFee}, ${consultationModes}
      )
      RETURNING *
    `;

    return rowToProfessional(row!);
  }
);
