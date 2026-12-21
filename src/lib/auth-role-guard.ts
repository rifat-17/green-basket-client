import { APIError } from "better-auth/api";

export const KNOWN_USER_ROLES = [
  "CUSTOMER",
  "STORE_MANAGER",
  "ADMIN",
] as const;

export type KnownUserRole = (typeof KNOWN_USER_ROLES)[number];

const SELF_SERVICE_ROLES: readonly KnownUserRole[] = [
  "CUSTOMER",
  "STORE_MANAGER",
];

type RoleGuardContext =
  | {
      path?: string;
      body?: unknown;
    }
  | null
  | undefined;

export const roleAdditionalField = {
  type: "string",
  required: false,
  defaultValue: "CUSTOMER",
  input: false,
} as const;

function normalizeKnownRole(value: unknown): KnownUserRole | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().toUpperCase().replace(/[\s-]+/g, "_");

  return (KNOWN_USER_ROLES as readonly string[]).includes(normalized)
    ? (normalized as KnownUserRole)
    : null;
}

function isSignUpRequest(context: Exclude<RoleGuardContext, null | undefined>) {
  return (
    typeof context.path === "string" &&
    (context.path === "/sign-up/email" ||
      context.path.endsWith("/sign-up/email"))
  );
}

function getSignUpRequestedRole(context: RoleGuardContext): unknown {
  if (!context || !isSignUpRequest(context)) {
    return undefined;
  }

  const body = context.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return undefined;
  }

  return (body as Record<string, unknown>).role;
}

export function resolveProvisionedRole(
  user: Record<string, unknown>,
  context: RoleGuardContext
): KnownUserRole {
  if (context == null) {
    // Direct server-side provisioning outside an HTTP auth endpoint may set
    // any known role explicitly.
    return normalizeKnownRole(user.role) ?? "CUSTOMER";
  }

  // Self-service sign-up may only request non-admin roles. `role` remains
  // `input: false`, so the request value is read here on the server instead
  // of being passed through Better Auth's user input parser.
  const requestedRole = normalizeKnownRole(getSignUpRequestedRole(context));

  if (requestedRole && SELF_SERVICE_ROLES.includes(requestedRole)) {
    return requestedRole;
  }

  return "CUSTOMER";
}

export function enforceTrustedRoleUpdate(
  data: Record<string, unknown>,
  context: RoleGuardContext
): void {
  if (!Object.prototype.hasOwnProperty.call(data, "role")) {
    return;
  }

  if (context == null) {
    // Internal/server-side provisioning outside an HTTP auth endpoint is the
    // only path allowed to change roles.
    return;
  }

  throw APIError.from("FORBIDDEN", {
    code: "ROLE_CHANGE_NOT_ALLOWED",
    message: "Role changes are not allowed through user-facing endpoints",
  });
}

export const roleDatabaseHooks = {
  user: {
    create: {
      before: async (
        user: Record<string, unknown>,
        context: RoleGuardContext
      ) => ({
        data: {
          ...user,
          role: resolveProvisionedRole(user, context),
        },
      }),
    },
    update: {
      before: async (
        data: Record<string, unknown>,
        context: RoleGuardContext
      ) => {
        enforceTrustedRoleUpdate(data, context);
      },
    },
  },
};
