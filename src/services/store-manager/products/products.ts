import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type {
  CreatedProduct,
  CreateProductInput,
  MyProductsResponse,
  StoreProduct,
  UpdateProductInput,
} from "@/types/store-manager/products/product";

/**
 * Creates a product for the signed-in store manager.
 * Store and category names are resolved server-side, so they are not sent here.
 */
export function createProduct(
  input: CreateProductInput,
  image: File
): Promise<CreatedProduct> {
  const formData = new FormData();

  formData.append("name", input.name.trim());
  formData.append("description", input.description.trim());
  formData.append("categoryId", input.categoryId);
  formData.append("price", input.price.trim());

  const discountedPrice = input.discountedPrice.trim();
  if (discountedPrice) {
    formData.append("discountedPrice", discountedPrice);
  }

  formData.append("unit", input.unit.trim());
  formData.append("stockQuantity", input.stockQuantity.trim());
  formData.append("image", image);

  // api-client sends FormData as-is so the browser sets the multipart boundary.
  return apiPost<CreatedProduct>("/products", formData);
}

export interface FetchMyProductsParams {
  page?: number;
  limit?: number;
  signal?: AbortSignal;
}

/**
 * Fetches the signed-in store manager's store products with pagination.
 */
export function fetchMyProducts({
  page = 1,
  limit = 8,
  signal,
}: FetchMyProductsParams = {}): Promise<MyProductsResponse> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  return apiGet<MyProductsResponse>(`/products/my-products?${query.toString()}`, {
    signal,
  });
}

/**
 * Updates a product owned by the signed-in store manager.
 * The image is optional; when omitted, the existing image is kept.
 */
export function updateProduct(
  productId: string,
  input: UpdateProductInput,
  image?: File | null
): Promise<StoreProduct> {
  const formData = new FormData();

  formData.append("name", input.name.trim());
  formData.append("description", input.description.trim());
  formData.append("categoryId", input.categoryId);
  formData.append("price", input.price.trim());
  // Always send discountedPrice (even when blank) so clearing a discount persists.
  formData.append("discountedPrice", input.discountedPrice.trim());
  formData.append("unit", input.unit.trim());
  formData.append("stockQuantity", input.stockQuantity.trim());

  if (image) {
    formData.append("image", image);
  }

  // api-client sends FormData as-is so the browser sets the multipart boundary.
  return apiPatch<StoreProduct>(
    `/products/${encodeURIComponent(productId)}`,
    formData
  );
}

/**
 * Deletes a product owned by the signed-in store manager.
 */
export function deleteProduct(productId: string): Promise<StoreProduct> {
  return apiDelete<StoreProduct>(`/products/${encodeURIComponent(productId)}`);
}
