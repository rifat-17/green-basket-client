import { apiGet } from "@/lib/api-client";

export interface ActiveStore {
  id: string;
  _id: string;
  name: string;
}

/**
 * Fetches active stores from the public stores endpoint.
 */
export function fetchActiveStores(
  signal?: AbortSignal
): Promise<ActiveStore[]> {
  return apiGet<ActiveStore[]>("/stores", { auth: false, signal });
}
