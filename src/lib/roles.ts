export const USER_ROLES = ["CUSTOMER", "STORE_MANAGER", "ADMIN"] as const

export type UserRole = (typeof USER_ROLES)[number]

export const DASHBOARD_ROUTES: Record<UserRole, string> = {
  CUSTOMER: "/dashboard/customer",
  STORE_MANAGER: "/dashboard/store-manager",
  ADMIN: "/dashboard/admin",
}

/**
 * Normalizes a role value coming from the session (e.g. "store-manager",
 * "store manager", "STORE_MANAGER") into a known role. Falls back to CUSTOMER.
 */
export function normalizeUserRole(role: unknown): UserRole {
  if (typeof role !== "string") return "CUSTOMER"

  const normalized = role.trim().toUpperCase().replace(/[\s-]+/g, "_")

  return (USER_ROLES as readonly string[]).includes(normalized)
    ? (normalized as UserRole)
    : "CUSTOMER"
}

export function getDashboardRoute(role: unknown): string {
  return DASHBOARD_ROUTES[normalizeUserRole(role)]
}
