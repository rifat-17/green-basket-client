import { apiGet, apiPatch } from "@/lib/api-client";

export interface AdminProfile {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  phone: string | null;
  address: string | null;
  role?: string;
}

export interface UpdateAdminProfilePayload {
  name?: string;
  phone?: string;
  address?: string;
}

/**
 * Fetches the authenticated admin's profile.
 */
export function getAdminProfile(signal?: AbortSignal): Promise<AdminProfile> {
  return apiGet<AdminProfile>("/users/admin/me", { signal });
}

/**
 * Updates the authenticated admin's profile. Only `name`, `phone`, and
 * `address` are forwarded; `email`, `role`, and `isActive` are never sent.
 */
export function updateAdminProfile(
  payload: UpdateAdminProfilePayload,
  signal?: AbortSignal
): Promise<AdminProfile> {
  const body: UpdateAdminProfilePayload = {};

  if (payload.name !== undefined) body.name = payload.name;
  if (payload.phone !== undefined) body.phone = payload.phone;
  if (payload.address !== undefined) body.address = payload.address;

  return apiPatch<AdminProfile>("/users/admin/me", body, { signal });
}
