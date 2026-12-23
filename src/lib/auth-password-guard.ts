import { APIError, createAuthMiddleware } from "better-auth/api";

import { validatePassword } from "./password-policy.js";

function isSignUpEmailPath(path: unknown): boolean {
  return (
    typeof path === "string" &&
    (path === "/sign-up/email" || path.endsWith("/sign-up/email"))
  );
}

export function enforceRegistrationPassword(password: string): void {
  const validation = validatePassword(password);

  if (!validation.isValid) {
    throw APIError.from("BAD_REQUEST", {
      code: "INVALID_PASSWORD",
      message:
        validation.message ??
        "Password does not meet the required complexity rules.",
    });
  }
}

export const registrationPasswordGuard = createAuthMiddleware(async (ctx) => {
  if (!isSignUpEmailPath(ctx.path)) {
    return;
  }

  const body = ctx.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return;
  }

  const password = (body as Record<string, unknown>).password;
  if (typeof password !== "string") {
    return;
  }

  enforceRegistrationPassword(password);
});
