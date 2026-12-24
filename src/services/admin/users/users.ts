import { apiGet, apiPatch } from "@/lib/api-client";

export const ADMIN_USER_ROLES = [
  "CUSTOMER",
  "STORE_MANAGER",
  "ADMIN",
] as const;

export type AdminUserRole = (typeof ADMIN_USER_ROLES)[number];

export interface AdminUser {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  phone: string | null;
  address: string | null;
  role: AdminUserRole;
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AdminUsersPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface AdminUsersResponse {
  users: AdminUser[];
  pagination: AdminUsersPagination;
}

export interface GetAdminUsersParams {
  page?: number;
  limit?: number;
  signal?: AbortSignal;
}

/**
 * Fetches a paginated list of all platform users for the Admin dashboard.
 */
export function getAdminUsers({
  page = 1,
  limit = 10,
  signal,
}: GetAdminUsersParams = {}): Promise<AdminUsersResponse> {
  const searchParams = new URLSearchParams();
  searchParams.set("page", String(page));
  searchParams.set("limit", String(limit));

  return apiGet<AdminUsersResponse>(
    `/users/admin/users?${searchParams.toString()}`,
    { signal }
  );
}

/**
 * Changes a user's platform role.
 */
export function updateAdminUserRole(
  userId: string,
  role: AdminUserRole
): Promise<AdminUser> {
  return apiPatch<AdminUser>(
    `/users/admin/users/${encodeURIComponent(userId)}/role`,
    { role }
  );
}

/**
 * Blocks or unblocks a user account using the isActive flag.
 */
export function updateAdminUserStatus(
  userId: string,
  isActive: boolean
): Promise<AdminUser> {
  return apiPatch<AdminUser>(
    `/users/admin/users/${encodeURIComponent(userId)}/status`,
    { isActive }
  );
}
