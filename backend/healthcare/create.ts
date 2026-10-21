import { api } from "encore.dev/api";
import { randomUUID } from "crypto";
import { db } from "../db";
import { Professional, rowToProfessional, ProfessionalRow } from "./types";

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
