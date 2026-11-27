import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { Bucket } from "encore.dev/storage/objects";

export const profileImagesBucket = new Bucket("profile-images", { public: true });

interface UploadImageParams {
  id: string;
  contentType: string;
}

interface UploadImageResponse {
  uploadUrl: string;
  publicUrl: string;
  objectName: string;
}

export const getProfileImageUploadUrl = api<UploadImageParams, UploadImageResponse>(
  { expose: true, auth: true, method: "POST", path: "/professionals/:id/profile-image-url" },
  async ({ id, contentType }) => {
    const authData = getAuthData()!;
    if (authData.role !== "admin" && authData.role !== "doctor") {
      throw APIError.permissionDenied("only doctors or admins can upload profile images");
    }

    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(contentType)) {
      throw APIError.invalidArgument("contentType must be a valid image MIME type");
    }

    const ext = contentType.split("/")[1].replace("jpeg", "jpg");
    const objectName = `${id}-${Date.now()}.${ext}`;

    const { url: uploadUrl } = await profileImagesBucket.signedUploadUrl(objectName, { ttl: 300 });
    const publicUrl = profileImagesBucket.publicUrl(objectName);

    return { uploadUrl, publicUrl, objectName };
  }
);
