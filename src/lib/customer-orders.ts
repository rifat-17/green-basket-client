export interface CustomerOrderStoreStatusLike {
  storeId?: string | null;
  storeName?: string | null;
  status: string;
}

export interface NormalizedCustomerOrderStoreStatus {
  storeId: string | null;
  storeName: string | null;
  status: string;
}

export interface CustomerOrderItemStatusLike {
  storeId?: string | null;
  storeName?: string | null;
  storeStatus?: string | null;
}

export interface CustomerOrderStatusLike {
  orderStatus: string;
  paymentStatus: string;
  storeStatuses?: CustomerOrderStoreStatusLike[] | null;
  items?: CustomerOrderItemStatusLike[] | null;
}

export function getCustomerOrderStoreStatuses(
  order: CustomerOrderStatusLike
): NormalizedCustomerOrderStoreStatus[] {
  if (Array.isArray(order.storeStatuses) && order.storeStatuses.length > 0) {
    return order.storeStatuses.map((store) => ({
      storeId: store.storeId ?? null,
      storeName: store.storeName ?? null,
      status: store.status,
    }));
  }

  const entriesByKey = new Map<string, NormalizedCustomerOrderStoreStatus>();
  const items = Array.isArray(order.items) ? order.items : [];

  for (const item of items) {
    const storeId = item.storeId ?? null;
    const storeName = item.storeName ?? null;
    const key = storeId
      ? `store:${storeId}`
      : `unresolved:${storeName ?? ""}`;
    const existing = entriesByKey.get(key);

    if (existing) {
      if (!existing.storeName && storeName) {
        existing.storeName = storeName;
      }
      continue;
    }

    entriesByKey.set(key, {
      storeId,
      storeName,
      status:
        typeof item.storeStatus === "string" && item.storeStatus
          ? item.storeStatus
          : order.orderStatus,
    });
  }

  return Array.from(entriesByKey.values());
}

export function hasCancelledStorePortion(
  order: CustomerOrderStatusLike
): boolean {
  const storeStatuses = getCustomerOrderStoreStatuses(order);

  if (storeStatuses.some((store) => store.status === "CANCELLED")) {
    return true;
  }

  const items = Array.isArray(order.items) ? order.items : [];
  return items.some((item) => item.storeStatus === "CANCELLED");
}

export function isOrderCancellable(order: CustomerOrderStatusLike): boolean {
  return order.orderStatus === "PENDING" && order.paymentStatus === "UNPAID";
}

export function isOrderPayable(order: CustomerOrderStatusLike): boolean {
  return isOrderCancellable(order) && !hasCancelledStorePortion(order);
}
