import { apiGet, apiPatch, apiPost } from "@/lib/api-client";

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
  description: string | null;
  logo: string | null;
  address: string | null;
  contactNumber: string | null;
  email: string | null;
  isActive: boolean;
  managerId: string | null;
  manager: AdminStoreAssignedManager | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateAdminStorePayload {
  name: string;
  description: string;
  address: string;
  contactNumber: string;
  logo: string | null;
  email: string | null;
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
 * Creates a new store from the Admin dashboard.
 */
export function createAdminStore(
  payload: CreateAdminStorePayload
): Promise<AdminStore> {
  return apiPost<AdminStore>("/stores", payload);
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
