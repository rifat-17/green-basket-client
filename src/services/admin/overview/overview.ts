import { apiGet } from "@/lib/api-client";

export interface AdminOverviewStats {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
}

export interface GetAdminOverviewParams {
  signal?: AbortSignal;
}

/**
 * Fetches platform-wide overview statistics for the signed-in admin.
 */
export function getAdminOverview({
  signal,
}: GetAdminOverviewParams = {}): Promise<AdminOverviewStats> {
  return apiGet<AdminOverviewStats>("/analytics/admin/overview", { signal });
}
