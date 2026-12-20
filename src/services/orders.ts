import { apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type {
  CancelOrderResponse,
  CreateOrderRequest,
  CustomerOrdersResponse,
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

/**
 * Retrieves the authenticated customer's orders, sorted newest first.
 */
export function getCustomerOrders(
  signal?: AbortSignal
): Promise<CustomerOrdersResponse> {
  return apiGet<CustomerOrdersResponse>("/orders", { signal });
}

/**
 * Cancels a pending, unpaid order owned by the authenticated customer.
 */
export function cancelCustomerOrder(
  orderId: string,
  signal?: AbortSignal
): Promise<CancelOrderResponse> {
  return apiPatch<CancelOrderResponse>(
    `/orders/${encodeURIComponent(orderId)}/cancel`,
    undefined,
    { signal }
  );
}
