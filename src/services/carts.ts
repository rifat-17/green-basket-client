import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type {
  AddCartItemRequest,
  AddCartItemResponse,
  CartResponse,
  UpdateCartItemRequest,
} from "@/types/cart";

/**
 * Fetches the authenticated customer's cart with current product details and
 * server-calculated totals.
 */
export function fetchCart(signal?: AbortSignal): Promise<CartResponse> {
  return apiGet<CartResponse>("/carts", { signal });
}

/**
 * Adds a product to the authenticated customer's cart. The backend returns the
 * stored cart document; use `fetchCart` for joined product details and totals.
 */
export function addCartItem(
  input: AddCartItemRequest,
  signal?: AbortSignal
): Promise<AddCartItemResponse> {
  return apiPost<AddCartItemResponse>("/carts/items", input, { signal });
}

/**
 * Sets the absolute quantity of a product in the authenticated customer's cart
 * and returns the refreshed cart with current product details and totals.
 */
export function updateCartItemQuantity(
  productId: string,
  input: UpdateCartItemRequest,
  signal?: AbortSignal
): Promise<CartResponse> {
  return apiPatch<CartResponse>(
    `/carts/items/${encodeURIComponent(productId)}`,
    input,
    { signal }
  );
}

/**
 * Removes a product from the authenticated customer's cart and returns the
 * refreshed cart with current product details and totals.
 */
export function removeCartItem(
  productId: string,
  signal?: AbortSignal
): Promise<CartResponse> {
  return apiDelete<CartResponse>(
    `/carts/items/${encodeURIComponent(productId)}`,
    { signal }
  );
}
