import { SHOP_CATEGORIES, SHOP_PRODUCTS } from "@/data/shop-products";
import type { Product } from "@/types/product";

export interface FetchShopProductsParams {
  category?: string;
  signal?: AbortSignal;
}

/**
 * Fetches grocery products for the Shop catalog.
 * Currently backed by local dummy data until the backend catalog API is connected.
 */
export async function fetchShopProducts({
  category,
  signal,
}: FetchShopProductsParams = {}): Promise<Product[]> {
  await new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    const timer = setTimeout(resolve, 250);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true }
    );
  });

  if (!category || category === "All") {
    return SHOP_PRODUCTS;
  }

  return SHOP_PRODUCTS.filter(
    (product) => product.category.toLowerCase() === category.toLowerCase()
  );
}

export async function fetchShopProductById(
  id: string
): Promise<Product | null> {
  return SHOP_PRODUCTS.find((product) => product.id === id) ?? null;
}

export function getShopCategories(): readonly string[] {
  return SHOP_CATEGORIES;
}
