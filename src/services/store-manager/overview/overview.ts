import { apiGet } from "@/lib/api-client";
import type { StoreOrderStatus } from "@/services/store-manager/orders/orders";

export interface StoreManagerOverviewStats {
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
}

export interface StoreManagerRecentOrderItem {
  productId: string | null;
  name: string | null;
  price: number | null;
  quantity: number | null;
  subtotal: number;
  storeName: string | null;
}

export interface StoreManagerRecentOrder {
  _id: string;
  customerName: string | null;
  createdAt: string | null;
  storeSubtotal: number;
  paymentStatus: string | null;
  orderStatus: StoreOrderStatus | null;
  statusVersion: number;
  items: StoreManagerRecentOrderItem[];
}

export interface StoreManagerAssignedStore {
  id: string;
  name: string | null;
}

export interface StoreManagerDailySalesPoint {
  date: string;
  sales: number;
  orders: number;
}

export interface StoreManagerOrderStatusBreakdownItem {
  status: StoreOrderStatus;
  count: number;
}

export interface StoreManagerOverview extends StoreManagerOverviewStats {
  store?: StoreManagerAssignedStore;
  stats: StoreManagerOverviewStats;
  recentOrders: StoreManagerRecentOrder[];
  dailySales?: StoreManagerDailySalesPoint[];
  orderStatusBreakdown?: StoreManagerOrderStatusBreakdownItem[];
}

export interface GetStoreManagerOverviewParams {
  signal?: AbortSignal;
}

/**
 * Fetches overview statistics and the five most recent orders for the
 * signed-in store manager's active store.
 */
export function getStoreManagerOverview({
  signal,
}: GetStoreManagerOverviewParams = {}): Promise<StoreManagerOverview> {
  return apiGet<StoreManagerOverview>(
    "/analytics/store-manager/overview",
    { signal }
  );
}
