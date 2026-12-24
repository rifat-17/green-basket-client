import {
  DEFAULT_SHOP_SORT,
  type ShopSort,
} from "@/lib/shop-sort";
import { isValidImageSrc, type Product } from "@/types/product";

const FALLBACK_API_URL = "http://localhost:5001";
const API_PREFIX = "/api/v1";
const DEFAULT_CATALOG_PAGE = 1;
const DEFAULT_CATALOG_LIMIT = 12;

const API_URL = (() => {
  const base = (process.env.NEXT_PUBLIC_API_URL || FALLBACK_API_URL).replace(
    /\/+$/,
    ""
  );

  return base.endsWith(API_PREFIX) ? base : `${base}${API_PREFIX}`;
})();

interface ApiPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: ApiPagination;
}

interface ApiProduct {
  _id: string;
  name: string;
  description?: string;
  categoryId?: string;
  categoryName: string;
  storeId?: string;
  storeName?: string;
  imageUrl: string;
  price: number;
  discountedPrice?: number | null;
  unit: string;
  stockQuantity?: number;
  availability: boolean;
  createdAt?: string;
}

export interface ShopCatalogPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ShopCatalogResponse {
  products: Product[];
  pagination: ShopCatalogPagination;
}

export class ShopProductsRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ShopProductsRequestError";
    this.status = status;
  }
}

async function fetchEnvelope<T>(
  path: string,
  signal?: AbortSignal
): Promise<ApiEnvelope<T>> {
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

  return payload;
}

async function fetchJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const payload = await fetchEnvelope<T>(path, signal);

  return payload.data as T;
}

function toOptionalString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function toOptionalNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function isShopCatalogPagination(
  value: unknown
): value is ShopCatalogPagination {
  if (!value || typeof value !== "object") {
    return false;
  }

  const pagination = value as Record<string, unknown>;

  return (
    typeof pagination.page === "number" &&
    typeof pagination.limit === "number" &&
    typeof pagination.total === "number" &&
    typeof pagination.totalPages === "number" &&
    typeof pagination.hasNextPage === "boolean" &&
    typeof pagination.hasPreviousPage === "boolean"
  );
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
    categoryId: toOptionalString(raw.categoryId),
    storeId: toOptionalString(raw.storeId),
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
    stockQuantity: toOptionalNumber(raw.stockQuantity),
    isAvailable: Boolean(raw.availability),
    image: isValidImageSrc(raw.imageUrl) ? raw.imageUrl.trim() : "",
    imageAlt: raw.name,
    store: raw.storeName ? { name: raw.storeName, location: "" } : undefined,
    createdAt: toOptionalString(raw.createdAt),
  };
}

export interface FetchShopProductsParams {
  signal?: AbortSignal;
}

export interface FetchShopCatalogParams {
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  storeId?: string;
  categoryId?: string;
  availability?: boolean;
  sort?: ShopSort;
  page?: number;
  limit?: number;
  signal?: AbortSignal;
}

function buildShopCatalogQuery({
  search,
  minPrice,
  maxPrice,
  storeId,
  categoryId,
  availability,
  sort = DEFAULT_SHOP_SORT,
  page = DEFAULT_CATALOG_PAGE,
  limit = DEFAULT_CATALOG_LIMIT,
}: Omit<FetchShopCatalogParams, "signal">): URLSearchParams {
  const query = new URLSearchParams();

  query.set("page", String(page));
  query.set("limit", String(limit));
  query.set("sort", sort);

  const trimmedSearch = search?.trim();
  if (trimmedSearch) {
    query.set("search", trimmedSearch);
  }

  if (typeof minPrice === "number" && Number.isFinite(minPrice)) {
    query.set("minPrice", String(minPrice));
  }

  if (typeof maxPrice === "number" && Number.isFinite(maxPrice)) {
    query.set("maxPrice", String(maxPrice));
  }

  const trimmedStoreId = storeId?.trim();
  if (trimmedStoreId) {
    query.set("storeId", trimmedStoreId);
  }

  const trimmedCategoryId = categoryId?.trim();
  if (trimmedCategoryId) {
    query.set("categoryId", trimmedCategoryId);
  }

  if (typeof availability === "boolean") {
    query.set("availability", String(availability));
  }

  return query;
}

/**
 * Fetches grocery products for the Shop catalog from the GreenBasket API.
 * Returns the legacy unpaginated list used by homepage sections.
 */
export async function fetchShopProducts({
  signal,
}: FetchShopProductsParams = {}): Promise<Product[]> {
  const products = await fetchJson<ApiProduct[]>("/products", signal);

  return products.map(mapApiProduct);
}

/**
 * Fetches a paginated, filterable page of Shop catalog products.
 * Pagination metadata is read from the API's top-level `pagination` field.
 */
export async function fetchShopCatalog({
  signal,
  ...params
}: FetchShopCatalogParams = {}): Promise<ShopCatalogResponse> {
  const query = buildShopCatalogQuery(params);
  const payload = await fetchEnvelope<ApiProduct[]>(
    `/products?${query.toString()}`,
    signal
  );

  if (!Array.isArray(payload.data) || !isShopCatalogPagination(payload.pagination)) {
    throw new Error("Unexpected response from the GreenBasket server.");
  }

  return {
    products: payload.data.map(mapApiProduct),
    pagination: payload.pagination,
  };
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
