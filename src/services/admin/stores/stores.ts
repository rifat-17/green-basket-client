import { apiGet, apiPatch } from "@/lib/api-client";

export interface AdminStoreAssignedManager {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  isActive: boolean;
}

export interface AdminStore {
  id: string;
  _id: string;
  name: string | null;
  isActive: boolean;
  managerId: string | null;
  manager: AdminStoreAssignedManager | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface GetAdminStoresParams {
  signal?: AbortSignal;
}

/**
 * Fetches all stores with their assigned manager details for the Admin dashboard.
 */
export function getAdminStores({
  signal,
}: GetAdminStoresParams = {}): Promise<AdminStore[]> {
  return apiGet<AdminStore[]>("/stores/admin", { signal });
}

/**
 * Assigns, reassigns, or unassigns (managerId = null) a store manager.
 */
export function assignAdminStoreManager(
  storeId: string,
  managerId: string | null
): Promise<AdminStore> {
  return apiPatch<AdminStore>(
    `/stores/${encodeURIComponent(storeId)}/manager`,
    { managerId }
  );
}
