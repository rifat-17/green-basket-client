import { apiPost } from "@/lib/api-client";

export interface CheckoutSessionResponse {
  orderId: string;
  sessionId: string;
  checkoutUrl: string;
}

/**
 * Requests a Stripe Checkout Session for an existing pending unpaid order.
 */
export function createCheckoutSession(
  orderId: string,
  signal?: AbortSignal
): Promise<CheckoutSessionResponse> {
  return apiPost<CheckoutSessionResponse>(
    "/payments/checkout-session",
    { orderId },
    { signal }
  );
}
