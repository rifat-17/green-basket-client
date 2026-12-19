import type { CartItem } from "@/types/cart";
import type { Product } from "@/types/product";

export const CART_STORAGE_KEY = "greenbasket_cart_v1";

function isValidCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<CartItem>;
  return (
    typeof candidate.productId === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.category === "string" &&
    typeof candidate.unit === "string" &&
    typeof candidate.price === "number" &&
    Number.isFinite(candidate.price) &&
    typeof candidate.image === "string" &&
    typeof candidate.imageAlt === "string" &&
    typeof candidate.quantity === "number" &&
    Number.isInteger(candidate.quantity) &&
    candidate.quantity > 0
  );
}

export function readCartFromStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidCartItem);
  } catch {
    return [];
  }
}

export function writeCartToStorage(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private-mode write errors
  }
}

export function upsertCartItem(
  items: CartItem[],
  product: Product,
  quantityToAdd: number
): CartItem[] {
  const safeQuantity = Math.max(1, Math.floor(quantityToAdd));
  const existingIndex = items.findIndex(
    (item) => item.productId === product.id
  );

  if (existingIndex === -1) {
    return [
      ...items,
      {
        productId: product.id,
        name: product.name,
        category: product.category,
        unit: product.unit,
        price: product.price,
        discountedPrice: product.discountedPrice,
        discountPercentage: product.discountPercentage,
        image: product.image,
        imageAlt: product.imageAlt,
        quantity: safeQuantity,
        storeName: product.store?.name,
      },
    ];
  }

  return items.map((item, index) =>
    index === existingIndex
      ? { ...item, quantity: item.quantity + safeQuantity }
      : item
  );
}

export function calculateCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
