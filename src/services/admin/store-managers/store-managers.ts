import { apiGet, apiPatch } from "@/lib/api-client";

export interface AdminStoreManager {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  phone: string | null;
  address: string | null;
  role: string;
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface GetAdminStoreManagersParams {
  signal?: AbortSignal;
}

/**
 * Fetches all Store Manager accounts for the Admin dashboard.
 */
export function getAdminStoreManagers({
  signal,
}: GetAdminStoreManagersParams = {}): Promise<AdminStoreManager[]> {
  return apiGet<AdminStoreManager[]>("/users/admin/store-managers", { signal });
}

/**
 * Activates or deactivates a Store Manager account by ID.
 */
export function updateAdminStoreManagerStatus(
  managerId: string,
  isActive: boolean
): Promise<AdminStoreManager> {
  return apiPatch<AdminStoreManager>(
    `/users/admin/store-managers/${encodeURIComponent(managerId)}/status`,
    { isActive }
  );
}
