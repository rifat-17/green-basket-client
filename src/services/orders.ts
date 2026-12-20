import { apiPost } from "@/lib/api-client";
import type { CreateOrderRequest, Order } from "@/types/order";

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
