import { apiGet } from "@/lib/api-client";
import type { Category } from "@/types/category";

/**
 * Fetches active product categories from the public categories endpoint.
 */
export function fetchActiveCategories(signal?: AbortSignal): Promise<Category[]> {
  return apiGet<Category[]>("/categories", { auth: false, signal });
}
