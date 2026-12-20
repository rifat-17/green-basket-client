import { apiPost } from "@/lib/api-client";
import type { OrderStatusResponse } from "@/types/order";

export interface CheckoutSessionResponse {
  sessionId: string;
  checkoutUrl: string;
}

export interface VerifyCheckoutSessionRequest {
  orderId: string;
  sessionId: string;
}

export interface VerifyCheckoutSessionResponse extends OrderStatusResponse {
  sessionId: string;
  alreadyProcessed: boolean;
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

/**
 * Verifies a Stripe Checkout Session directly with the backend and confirms payment.
 */
export function verifyCheckoutSession(
  input: VerifyCheckoutSessionRequest,
  signal?: AbortSignal
): Promise<VerifyCheckoutSessionResponse> {
  return apiPost<VerifyCheckoutSessionResponse>(
    "/payments/verify-session",
    input,
    { signal }
  );
}
