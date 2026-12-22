import { apiGet, apiPatch } from "@/lib/api-client";
import type { PaymentMethod } from "@/types/order";

export type StoreOrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY_FOR_PICKUP"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export interface StoreOrderItem {
  productId: string | null;
  name: string | null;
  price: number | null;
  quantity: number | null;
  subtotal: number;
  storeName: string | null;
}

export interface StoreOrderDeliveryInfo {
  customerName: string | null;
  contactNumber: string | null;
  address: string | null;
}

export interface StoreOrder {
  _id: string;
  customerName: string | null;
  deliveryInfo?: StoreOrderDeliveryInfo | null;
  createdAt: string | null;
  paidAt?: string | null;
  items: StoreOrderItem[];
  storeSubtotal: number;
  paymentMethod?: PaymentMethod | null;
  paymentStatus: string | null;
  orderStatus: StoreOrderStatus | null;
  statusVersion: number;
}

export interface StoreOrdersPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface StoreOrdersResponse {
  orders: StoreOrder[];
  pagination: StoreOrdersPagination;
}

export interface GetStoreOrdersParams {
  page?: number;
  limit?: number;
  signal?: AbortSignal;
}

export interface UpdateStoreOrderStatusInput {
  orderStatus: StoreOrderStatus;
  statusVersion: number;
}

export interface UpdateStoreOrderStatusResponse {
  _id: string;
  storeId: string;
  orderStatus: StoreOrderStatus;
  overallOrderStatus: StoreOrderStatus;
  paymentStatus: string | null;
  updatedAt: string;
  statusVersion?: number;
}

/**
 * Fetches orders for the signed-in store manager's active store with
 * store-scoped items and subtotals.
 */
export function getStoreOrders({
  page,
  limit,
  signal,
}: GetStoreOrdersParams = {}): Promise<StoreOrdersResponse> {
  const query = new URLSearchParams();

  if (page !== undefined) {
    query.set("page", String(page));
  }

  if (limit !== undefined) {
    query.set("limit", String(limit));
  }

  const queryString = query.toString();
  const path = queryString
    ? `/orders/store-orders?${queryString}`
    : "/orders/store-orders";

  return apiGet<StoreOrdersResponse>(path, { signal });
}

/**
 * Advances the order status for the signed-in store manager's store.
 * Sends the order's `statusVersion` so stale/concurrent updates are rejected
 * instead of overwriting newer state. `storeId` and `paymentStatus` are never sent.
 */
export function updateStoreOrderStatus(
  orderId: string,
  input: UpdateStoreOrderStatusInput,
  signal?: AbortSignal
): Promise<UpdateStoreOrderStatusResponse> {
  const body: UpdateStoreOrderStatusInput = {
    orderStatus: input.orderStatus,
    statusVersion: input.statusVersion,
  };

  return apiPatch<UpdateStoreOrderStatusResponse>(
    `/orders/${encodeURIComponent(orderId)}/status`,
    body,
    { signal }
  );
}
