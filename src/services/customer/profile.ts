import { apiGet, apiPatch } from "@/lib/api-client";
import type {
  CustomerProfile,
  UpdateCustomerProfilePayload,
} from "@/types/customer/profile";

/**
 * Fetches the authenticated customer's profile. `apiGet` unwraps the backend
 * `{ success, message, data }` envelope and resolves with `data`.
 */
export function getCustomerProfile(
  signal?: AbortSignal
): Promise<CustomerProfile> {
  return apiGet<CustomerProfile>("/users/me", { signal });
}

/**
 * Updates the authenticated customer's profile. Only `name`, `image`, `phone`,
 * and `address` are forwarded; `email` and `role` are never sent.
 */
export function updateCustomerProfile(
  payload: UpdateCustomerProfilePayload,
  signal?: AbortSignal
): Promise<CustomerProfile> {
  const body: UpdateCustomerProfilePayload = {};

  if (payload.name !== undefined) body.name = payload.name;
  if (payload.image !== undefined) body.image = payload.image;
  if (payload.phone !== undefined) body.phone = payload.phone;
  if (payload.address !== undefined) body.address = payload.address;

  return apiPatch<CustomerProfile>("/users/me", body, { signal });
}
