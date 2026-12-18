import { apiPost } from "@/lib/api-client";
import type {
  CreatedProduct,
  CreateProductInput,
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
