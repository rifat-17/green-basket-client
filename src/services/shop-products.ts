import { isValidImageSrc, type Product } from "@/types/product";

const FALLBACK_API_URL = "http://localhost:5001";
const API_PREFIX = "/api/v1";

const API_URL = (() => {
  const base = (process.env.NEXT_PUBLIC_API_URL || FALLBACK_API_URL).replace(
    /\/+$/,
    ""
  );

  return base.endsWith(API_PREFIX) ? base : `${base}${API_PREFIX}`;
})();

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data?: T;
}

interface ApiProduct {
  _id: string;
  name: string;
  description?: string;
  categoryName: string;
  storeName?: string;
  imageUrl: string;
  price: number;
  discountedPrice?: number | null;
  unit: string;
  availability: boolean;
}

class ShopProductsRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ShopProductsRequestError";
    this.status = status;
  }
}

async function fetchJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { Accept: "application/json" },
      signal,
    });
  } catch (error) {
    if ((error as { name?: string } | null)?.name === "AbortError") {
      throw error;
    }

    throw new Error("Unable to reach the GreenBasket server. Please try again.");
  }

  const payload = (await response
    .json()
    .catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok) {
    throw new ShopProductsRequestError(
      payload?.message?.trim() || "Unable to load products. Please try again.",
      response.status
    );
  }

  if (!payload || typeof payload !== "object" || !("data" in payload)) {
    throw new Error("Unexpected response from the GreenBasket server.");
  }

  return payload.data as T;
}

function mapApiProduct(raw: ApiProduct): Product {
  const hasValidDiscount =
    typeof raw.discountedPrice === "number" &&
    raw.discountedPrice > 0 &&
    raw.discountedPrice < raw.price;
  const discountPercentage = hasValidDiscount
    ? Math.round(((raw.price - raw.discountedPrice!) / raw.price) * 100)
    : 0;

  return {
    id: raw._id,
    name: raw.name,
    category: raw.categoryName,
    description: raw.description,
    unit: raw.unit,
    price: raw.price,
    discountedPrice:
      hasValidDiscount && discountPercentage > 0
        ? raw.discountedPrice!
        : undefined,
    discountPercentage:
      hasValidDiscount && discountPercentage > 0
        ? discountPercentage
        : undefined,
    isAvailable: Boolean(raw.availability),
    image: isValidImageSrc(raw.imageUrl) ? raw.imageUrl.trim() : "",
    imageAlt: raw.name,
    store: raw.storeName ? { name: raw.storeName, location: "" } : undefined,
  };
}

export interface FetchShopProductsParams {
  signal?: AbortSignal;
}

/**
 * Fetches grocery products for the Shop catalog from the GreenBasket API.
 */
export async function fetchShopProducts({
  signal,
}: FetchShopProductsParams = {}): Promise<Product[]> {
  const products = await fetchJson<ApiProduct[]>("/products", signal);

  return products.map(mapApiProduct);
}

export async function fetchShopProductById(
  id: string
): Promise<Product | null> {
  try {
    const product = await fetchJson<ApiProduct>(
      `/products/${encodeURIComponent(id)}`
    );

    return mapApiProduct(product);
  } catch (error) {
    if (error instanceof ShopProductsRequestError && error.status === 404) {
      return null;
    }

    throw error;
  }
}
