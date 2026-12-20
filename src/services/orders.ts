import { apiGet, apiPost } from "@/lib/api-client";
import type {
  CreateOrderRequest,
  Order,
  OrderStatusResponse,
} from "@/types/order";

/**
 * Creates a pending order from the authenticated customer's current cart and
 * delivery details.
 */
export function createOrder(
  input: CreateOrderRequest,
  signal?: AbortSignal
): Promise<Order> {
  return apiPost<Order>("/orders", input, { signal });
}

/**
 * Retrieves the authenticated customer's order payment and fulfillment status.
 */
export function getCustomerOrderStatus(
  orderId: string,
  signal?: AbortSignal
): Promise<OrderStatusResponse> {
  return apiGet<OrderStatusResponse>(
    `/orders/${encodeURIComponent(orderId)}`,
    { signal }
  );
}
