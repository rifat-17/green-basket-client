import type { UserRole } from "@/lib/roles";

export type RegistrationRole = Extract<UserRole, "CUSTOMER" | "STORE_MANAGER">;

export interface RegistrationFormValues {
  name: string;
  email: string;
  photoUrl: string;
  password: string;
  role: RegistrationRole;
}

export interface RegistrationFieldErrors {
  name?: string;
  email?: string;
  photoUrl?: string;
  password?: string;
}

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface LoginFieldErrors {
  email?: string;
  password?: string;
}

export interface PasswordValidationResult {
  isValid: boolean;
  hasMinLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  message?: string;
}

export function validatePassword(password: string): PasswordValidationResult {
  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const isValid = hasMinLength && hasUppercase && hasLowercase;

  if (isValid) {
    return {
      isValid: true,
      hasMinLength,
      hasUppercase,
      hasLowercase,
    };
  }

  const missing: string[] = [];
  if (!hasMinLength) missing.push("at least 6 characters");
  if (!hasUppercase) missing.push("one uppercase letter");
  if (!hasLowercase) missing.push("one lowercase letter");

  return {
    isValid: false,
    hasMinLength,
    hasUppercase,
    hasLowercase,
    message: `Password must contain ${missing.join(", ")}.`,
  };
}

export function validateRegistrationForm(
  values: RegistrationFormValues
): RegistrationFieldErrors {
  const errors: RegistrationFieldErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your full name.";
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = "Please enter a valid email address.";
  }

  const trimmedPhotoUrl = values.photoUrl.trim();
  if (trimmedPhotoUrl) {
    try {
      const parsed = new URL(trimmedPhotoUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        errors.photoUrl = "Photo URL must start with http:// or https://.";
      }
    } catch {
      errors.photoUrl = "Please enter a valid photo URL.";
    }
  }

  const passwordResult = validatePassword(values.password);
  if (!passwordResult.isValid) {
    errors.password = passwordResult.message;
  }

  return errors;
}

export function validateLoginForm(values: LoginFormValues): LoginFieldErrors {
  const errors: LoginFieldErrors = {};

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Please enter your password.";
  }

  return errors;
}

/**
 * Validates that a callbackUrl is a safe internal relative path,
 * preventing open redirects to external origins or protocol-relative URLs.
 */
export function getSafeCallbackUrl(
  rawCallbackUrl: string | string[] | null | undefined
): string | null {
  const value = Array.isArray(rawCallbackUrl)
    ? rawCallbackUrl[0]
    : rawCallbackUrl;

  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return null;
  if (trimmed.includes("://") || /[\u0000-\u001f\u007f]/.test(trimmed)) {
    return null;
  }

  return trimmed;
}

/**
 * Resolves the post-login callback path for a protected dashboard route,
 * preferring the requested internal pathname when it stays within `fallbackPath`.
 */
export function resolveDashboardCallbackPath(
  fallbackPath: string,
  requestedPathname: string | null | undefined
): string {
  const safePath = getSafeCallbackUrl(requestedPathname);
  if (!safePath) {
    return fallbackPath;
  }

  if (
    safePath === fallbackPath ||
    safePath.startsWith(`${fallbackPath}/`) ||
    safePath.startsWith(`${fallbackPath}?`)
  ) {
    return safePath;
  }

  return fallbackPath;
}
