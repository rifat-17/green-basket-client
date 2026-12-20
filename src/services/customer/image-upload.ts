import { apiPost } from "@/lib/api-client";

export interface UploadedProfileImage {
  url: string;
  publicId: string;
}

/**
 * Uploads a profile image for the authenticated customer. `apiPost` sends
 * FormData as-is so the browser sets the multipart boundary, and unwraps the
 * backend `{ success, message, data }` envelope to `{ url, publicId }`.
 */
export function uploadCustomerProfileImage(
  file: File
): Promise<UploadedProfileImage> {
  const formData = new FormData();

  formData.append("image", file);

  return apiPost<UploadedProfileImage>("/users/me/image", formData);
}
