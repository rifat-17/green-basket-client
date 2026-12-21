import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { resolveDashboardCallbackPath } from "@/lib/auth-validation";
import {
  getDashboardRoute,
  normalizeUserRole,
  type UserRole,
} from "@/lib/roles";

export interface AuthenticatedDashboardUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: UserRole;
}

/**
 * Verifies the Better Auth session on the server and enforces role-based access
 * for dashboard routes. Redirects unauthenticated users to /login with callbackUrl,
 * and redirects authenticated users with a different role to their own dashboard.
 */
export async function requireDashboardRole(
  requiredRole: UserRole,
  callbackPath: string
): Promise<AuthenticatedDashboardUser> {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  if (!session) {
    const returnPath = resolveDashboardCallbackPath(
      callbackPath,
      requestHeaders.get("x-pathname")
    );
    redirect(`/login?callbackUrl=${encodeURIComponent(returnPath)}`);
  }

  const rawRole = (session.user as { role?: unknown }).role;
  const role = normalizeUserRole(rawRole);

  if (role !== requiredRole) {
    redirect(getDashboardRoute(role));
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role,
  };
}
