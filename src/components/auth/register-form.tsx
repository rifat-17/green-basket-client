"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  ImageIcon,
  Leaf,
  Loader2,
  Lock,
  Mail,
  Store,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import {
  validatePassword,
  validateRegistrationForm,
  type RegistrationFieldErrors,
  type RegistrationRole,
} from "@/lib/auth-validation";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS: Array<{
  value: RegistrationRole;
  label: string;
  description: string;
  icon: typeof User;
}> = [
  {
    value: "CUSTOMER",
    label: "Normal User",
    description: "Browse groceries, manage cart & order",
    icon: User,
  },
  {
    value: "STORE_MANAGER",
    label: "Store Manager",
    description: "Manage store inventory & fulfill orders",
    icon: Store,
  },
];

export function RegisterForm() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RegistrationRole>("CUSTOMER");
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<RegistrationFieldErrors>({});
  const [toastError, setToastError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordStatus = validatePassword(password);

  const clearFieldError = (field: keyof RegistrationFieldErrors) => {
    setFieldErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setToastError(null);
    const errors = validateRegistrationForm({
      name,
      email,
      photoUrl,
      password,
      role,
    });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const trimmedPhotoUrl = photoUrl.trim();
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(trimmedPhotoUrl ? { image: trimmedPhotoUrl } : {}),
      });

      if (error) {
        setToastError(
          error.message || "Unable to create your account. Please try again."
        );
        return;
      }

      router.push("/login");
      router.refresh();
    } catch (err) {
      setToastError(
        err instanceof Error
          ? err.message
          : "Something went wrong during registration. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0.15 : 0.4, ease: "easeOut" }}
      className="w-full max-w-lg rounded-3xl border border-border/80 bg-card p-6 shadow-xl shadow-forest/8 sm:p-8"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-forest text-lime shadow-sm shadow-forest/20">
          <Leaf className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
            Create your account
          </h1>
          <p className="text-sm text-muted-foreground">
            Join GreenBasket for fresh groceries delivered to your door.
          </p>
        </div>
      </div>

      {/* Toast-style error notification */}
      <AnimatePresence>
        {toastError && (
          <motion.div
            role="alert"
            aria-live="assertive"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: shouldReduceMotion ? 0.12 : 0.2 }}
            className="mt-5 flex items-start justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{toastError}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastError(null)}
              aria-label="Dismiss error notification"
              className="rounded-md p-0.5 text-destructive/80 transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        {/* Name */}
        <div>
          <label
            htmlFor="register-name"
            className="block text-sm font-semibold text-charcoal"
          >
            Full Name
          </label>
          <div className="relative mt-1.5">
            <User
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearFieldError("name");
              }}
              placeholder="Amina Rahman"
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={
                fieldErrors.name ? "register-name-error" : undefined
              }
              className={cn(
                "h-11 w-full rounded-xl border bg-background pr-4 pl-10 text-sm text-charcoal placeholder:text-muted-foreground focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15",
                fieldErrors.name ? "border-destructive" : "border-input"
              )}
            />
          </div>
          {fieldErrors.name && (
            <p
              id="register-name-error"
              className="mt-1.5 text-xs font-medium text-destructive"
            >
              {fieldErrors.name}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-semibold text-charcoal"
          >
            Email Address
          </label>
          <div className="relative mt-1.5">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError("email");
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? "register-email-error" : undefined
              }
              className={cn(
                "h-11 w-full rounded-xl border bg-background pr-4 pl-10 text-sm text-charcoal placeholder:text-muted-foreground focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15",
                fieldErrors.email ? "border-destructive" : "border-input"
              )}
            />
          </div>
          {fieldErrors.email && (
            <p
              id="register-email-error"
              className="mt-1.5 text-xs font-medium text-destructive"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Photo URL */}
        <div>
          <label
            htmlFor="register-photo"
            className="block text-sm font-semibold text-charcoal"
          >
            Photo URL{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <div className="relative mt-1.5">
            <ImageIcon
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="register-photo"
              name="photoUrl"
              type="url"
              value={photoUrl}
              onChange={(e) => {
                setPhotoUrl(e.target.value);
                clearFieldError("photoUrl");
              }}
              placeholder="https://example.com/avatar.jpg"
              aria-invalid={Boolean(fieldErrors.photoUrl)}
              aria-describedby={
                fieldErrors.photoUrl ? "register-photo-error" : undefined
              }
              className={cn(
                "h-11 w-full rounded-xl border bg-background pr-4 pl-10 text-sm text-charcoal placeholder:text-muted-foreground focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15",
                fieldErrors.photoUrl ? "border-destructive" : "border-input"
              )}
            />
          </div>
          {fieldErrors.photoUrl && (
            <p
              id="register-photo-error"
              className="mt-1.5 text-xs font-medium text-destructive"
            >
              {fieldErrors.photoUrl}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="register-password"
            className="block text-sm font-semibold text-charcoal"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <Lock
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError("password");
              }}
              placeholder="Create a strong password"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby="register-password-rules register-password-error"
              className={cn(
                "h-11 w-full rounded-xl border bg-background pr-11 pl-10 text-sm text-charcoal placeholder:text-muted-foreground focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15",
                fieldErrors.password ? "border-destructive" : "border-input"
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-charcoal"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {fieldErrors.password && (
            <p
              id="register-password-error"
              className="mt-1.5 text-xs font-medium text-destructive"
            >
              {fieldErrors.password}
            </p>
          )}

          <ul
            id="register-password-rules"
            className="mt-2 grid grid-cols-1 gap-1 text-xs sm:grid-cols-3"
          >
            <li
              className={cn(
                "flex items-center gap-1.5",
                passwordStatus.hasMinLength
                  ? "font-medium text-forest"
                  : "text-muted-foreground"
              )}
            >
              <Check className="size-3.5 shrink-0" aria-hidden="true" />
              6+ characters
            </li>
            <li
              className={cn(
                "flex items-center gap-1.5",
                passwordStatus.hasUppercase
                  ? "font-medium text-forest"
                  : "text-muted-foreground"
              )}
            >
              <Check className="size-3.5 shrink-0" aria-hidden="true" />
              1 uppercase
            </li>
            <li
              className={cn(
                "flex items-center gap-1.5",
                passwordStatus.hasLowercase
                  ? "font-medium text-forest"
                  : "text-muted-foreground"
              )}
            >
              <Check className="size-3.5 shrink-0" aria-hidden="true" />
              1 lowercase
            </li>
          </ul>
        </div>

        {/* Role Selection */}
        <fieldset>
          <legend className="block text-sm font-semibold text-charcoal">
            Account Type
          </legend>
          <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ROLE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isSelected = role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRole(option.value)}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    isSelected
                      ? "border-forest bg-lime/20 shadow-xs"
                      : "border-border bg-background hover:border-forest/40 hover:bg-forest/5"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-xl",
                      isSelected
                        ? "bg-forest text-lime"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-charcoal">
                      {option.label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                      {option.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Submit */}
        <motion.div
          whileHover={shouldReduceMotion || isSubmitting ? undefined : { scale: 1.01 }}
          whileTap={shouldReduceMotion || isSubmitting ? undefined : { scale: 0.98 }}
        >
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="h-12 w-full gap-2 rounded-full bg-forest text-base font-semibold text-cream shadow-md shadow-forest/20 hover:bg-forest/90 disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Creating account...
              </>
            ) : (
              "Register"
            )}
          </Button>
        </motion.div>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-forest underline-offset-4 hover:underline"
        >
          Login
        </Link>
      </p>
    </motion.div>
  );
}
