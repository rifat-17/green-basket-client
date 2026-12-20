import { apiGet, apiPatch, apiPost } from "@/lib/api-client";

export interface StoreManagerProfile {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  phone: string | null;
  address: string | null;
}

export interface UpdateStoreManagerProfilePayload {
  name?: string;
  image?: string;
  phone?: string;
  address?: string;
}

export interface UploadedStoreManagerProfileImage {
  url: string;
  publicId: string;
}

/**
 * Fetches the authenticated store manager's profile.
 */
export function getStoreManagerProfile(
  signal?: AbortSignal
): Promise<StoreManagerProfile> {
  return apiGet<StoreManagerProfile>("/users/store-manager/me", { signal });
}

/**
 * Updates the authenticated store manager's profile. Only `name`, `image`,
 * `phone`, and `address` are forwarded; `email` and `role` are never sent.
 */
export function updateStoreManagerProfile(
  payload: UpdateStoreManagerProfilePayload,
  signal?: AbortSignal
): Promise<StoreManagerProfile> {
  const body: UpdateStoreManagerProfilePayload = {};

  if (payload.name !== undefined) body.name = payload.name;
  if (payload.image !== undefined) body.image = payload.image;
  if (payload.phone !== undefined) body.phone = payload.phone;
  if (payload.address !== undefined) body.address = payload.address;

  return apiPatch<StoreManagerProfile>("/users/store-manager/me", body, {
    signal,
  });
}

/**
 * Uploads a profile image for the authenticated store manager.
 */
export function uploadStoreManagerProfileImage(
  file: File
): Promise<UploadedStoreManagerProfileImage> {
  const formData = new FormData();

  formData.append("image", file);

  return apiPost<UploadedStoreManagerProfileImage>(
    "/users/store-manager/me/image",
    formData
  );
}
