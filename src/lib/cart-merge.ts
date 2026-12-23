import type {
  AddCartItemRequest,
  CartItem,
  CartResponse,
  UpdateCartItemRequest,
} from "@/types/cart";

export interface CartMergePlanItem {
  productId: string;
  quantity: number;
}

export interface CartMergePlan {
  items: CartMergePlanItem[];
  skippedProductIds: string[];
}

export interface SynchronizeGuestCartOptions {
  guestItems: CartItem[];
  initialCart?: CartResponse;
  fetchCart: (signal?: AbortSignal) => Promise<CartResponse>;
  addCartItem: (
    input: AddCartItemRequest,
    signal?: AbortSignal
  ) => Promise<unknown>;
  updateCartItemQuantity?: (
    productId: string,
    input: UpdateCartItemRequest,
    signal?: AbortSignal
  ) => Promise<unknown>;
  removeCartItem?: (
    productId: string,
    signal?: AbortSignal
  ) => Promise<unknown>;
  signal?: AbortSignal;
  onSynced?: () => void;
  onRollbackError?: (error: unknown, item: CartMergePlanItem) => void;
}

export interface SynchronizeGuestCartResult {
  cart: CartResponse;
  addedProductIds: string[];
  skippedProductIds: string[];
}

/**
 * Combines duplicate guest cart entries for the same product while keeping
 * their first-seen ordering and metadata.
 */
export function aggregateGuestCartItems(items: CartItem[]): CartItem[] {
  const aggregated = new Map<string, CartItem>();

  for (const item of Array.isArray(items) ? items : []) {
    if (
      !item ||
      typeof item.productId !== "string" ||
      !item.productId.trim() ||
      typeof item.quantity !== "number" ||
      !Number.isFinite(item.quantity) ||
      item.quantity < 1
    ) {
      continue;
    }

    const productId = item.productId;
    const quantity = Math.floor(item.quantity);

    if (quantity < 1) {
      continue;
    }

    const existing = aggregated.get(productId);

    if (existing) {
      aggregated.set(productId, {
        ...existing,
        quantity: existing.quantity + quantity,
      });
    } else {
      aggregated.set(productId, { ...item, quantity });
    }
  }

  return [...aggregated.values()];
}

/**
 * Builds the incremental quantities to add to the authenticated server cart.
 * Guest duplicates are combined, server quantities are preserved, and the
 * requested addition is capped to the remaining available stock.
 */
export function buildCartMergePlan(
  guestItems: CartItem[],
  serverCart: CartResponse
): CartMergePlan {
  const aggregatedGuestItems = aggregateGuestCartItems(guestItems);
  const serverItemsByProductId = new Map(
    (Array.isArray(serverCart?.items) ? serverCart.items : []).map((item) => [
      item.productId,
      item,
    ])
  );
  const items: CartMergePlanItem[] = [];
  const skippedProductIds: string[] = [];

  for (const guestItem of aggregatedGuestItems) {
    const productId = guestItem.productId;
    const serverItem = serverItemsByProductId.get(productId);

    if (serverItem) {
      if (serverItem.isAvailable === false) {
        skippedProductIds.push(productId);
        continue;
      }

      const stockQuantity = Number(serverItem.stockQuantity);
      const existingQuantity = Number(serverItem.quantity);
      const safeExistingQuantity =
        Number.isFinite(existingQuantity) && existingQuantity > 0
          ? Math.floor(existingQuantity)
          : 0;

      if (
        !Number.isFinite(stockQuantity) ||
        stockQuantity <= 0 ||
        safeExistingQuantity >= stockQuantity
      ) {
        skippedProductIds.push(productId);
        continue;
      }

      const availableQuantity =
        Math.floor(stockQuantity) - safeExistingQuantity;
      const quantityToAdd = Math.min(guestItem.quantity, availableQuantity);

      if (quantityToAdd < 1) {
        skippedProductIds.push(productId);
        continue;
      }

      items.push({ productId, quantity: quantityToAdd });
      continue;
    }

    if (guestItem.isAvailable === false) {
      skippedProductIds.push(productId);
      continue;
    }

    let quantityToAdd = guestItem.quantity;

    if (
      typeof guestItem.stockQuantity === "number" &&
      Number.isFinite(guestItem.stockQuantity)
    ) {
      if (guestItem.stockQuantity <= 0) {
        skippedProductIds.push(productId);
        continue;
      }

      quantityToAdd = Math.min(
        quantityToAdd,
        Math.floor(guestItem.stockQuantity)
      );
    }

    if (quantityToAdd < 1) {
      skippedProductIds.push(productId);
      continue;
    }

    items.push({ productId, quantity: quantityToAdd });
  }

  return { items, skippedProductIds };
}

function isSkippableGuestItemError(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("status" in error)) {
    return false;
  }

  const status = (error as { status?: unknown }).status;
  return status === 400 || status === 404;
}

async function rollbackAddedItems({
  addedItems,
  previousQuantities,
  updateCartItemQuantity,
  removeCartItem,
  onRollbackError,
}: {
  addedItems: CartMergePlanItem[];
  previousQuantities: Map<string, number>;
  updateCartItemQuantity?: SynchronizeGuestCartOptions["updateCartItemQuantity"];
  removeCartItem?: SynchronizeGuestCartOptions["removeCartItem"];
  onRollbackError?: SynchronizeGuestCartOptions["onRollbackError"];
}): Promise<void> {
  for (const item of [...addedItems].reverse()) {
    const previousQuantity = previousQuantities.get(item.productId) ?? 0;

    try {
      if (previousQuantity > 0) {
        if (updateCartItemQuantity) {
          await updateCartItemQuantity(item.productId, {
            quantity: previousQuantity,
          });
        }
      } else if (removeCartItem) {
        await removeCartItem(item.productId);
      }
    } catch (error) {
      onRollbackError?.(error, item);
    }
  }
}

export async function synchronizeGuestCart({
  guestItems,
  initialCart,
  fetchCart,
  addCartItem,
  updateCartItemQuantity,
  removeCartItem,
  signal,
  onSynced,
  onRollbackError,
}: SynchronizeGuestCartOptions): Promise<SynchronizeGuestCartResult> {
  const aggregatedGuestItems = aggregateGuestCartItems(guestItems);

  if (aggregatedGuestItems.length === 0) {
    const cart = initialCart ?? (await fetchCart(signal));
    onSynced?.();
    return { cart, addedProductIds: [], skippedProductIds: [] };
  }

  const serverCart = initialCart ?? (await fetchCart(signal));
  const plan = buildCartMergePlan(aggregatedGuestItems, serverCart);
  const previousQuantities = new Map(
    (Array.isArray(serverCart?.items) ? serverCart.items : []).map((item) => [
      item.productId,
      Number.isFinite(Number(item.quantity))
        ? Math.floor(Number(item.quantity))
        : 0,
    ])
  );
  const addedItems: CartMergePlanItem[] = [];
  const skippedProductIds = [...plan.skippedProductIds];

  try {
    for (const item of plan.items) {
      try {
        await addCartItem(
          { productId: item.productId, quantity: item.quantity },
          signal
        );
        addedItems.push(item);
      } catch (error) {
        if (isSkippableGuestItemError(error)) {
          skippedProductIds.push(item.productId);
          continue;
        }

        throw error;
      }
    }

    const cart =
      addedItems.length > 0 ? await fetchCart(signal) : serverCart;

    onSynced?.();

    return {
      cart,
      addedProductIds: addedItems.map((item) => item.productId),
      skippedProductIds,
    };
  } catch (error) {
    await rollbackAddedItems({
      addedItems,
      previousQuantities,
      updateCartItemQuantity,
      removeCartItem,
      onRollbackError,
    });
    throw error;
  }
}
