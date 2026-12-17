"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Leaf, Loader2, Lock, Mail } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import {
  getSafeCallbackUrl,
  validateLoginForm,
  type LoginFieldErrors,
} from "@/lib/auth-validation";
import { getDashboardRoute } from "@/lib/roles";
import { cn } from "@/lib/utils";

export interface LoginFormProps {
  callbackUrl?: string | null;
  isGoogleConfigured: boolean;
}

function GoogleIcon() {
  return (
    <svg
      className="size-4 shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.14H1.02v3.14C3.03 21.14 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.01c-.25-.73-.39-1.52-.39-2.33s.14-1.6.39-2.33V6.21H1.02C.37 7.51 0 8.97 0 11.68s.37 4.17 1.02 5.47l4.01-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.03 2.86 1.02 6.85l4.01 3.14c.98-2.95 3.73-5.24 6.97-5.24Z"
      />
    </svg>
  );
}

export function LoginForm({
  callbackUrl,
  isGoogleConfigured,
}: LoginFormProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const safeCallbackUrl = getSafeCallbackUrl(callbackUrl);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [isSubmittingEmail, setIsSubmittingEmail] = useState(false);
  const [isSubmittingGoogle, setIsSubmittingGoogle] = useState(false);

  const isBusy = isSubmittingEmail || isSubmittingGoogle;

  const clearFieldError = (field: keyof LoginFieldErrors) => {
    setFieldErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev
    );
  };

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy) return;

    const errors = validateLoginForm({ email, password });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmittingEmail(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        toast.error("Invalid email or password. Please try again.");
        return;
      }

      const sessionResponse = await authClient.getSession();
      const authenticatedUser =
        sessionResponse.data?.user ?? data?.user ?? null;
      const role = authenticatedUser
        ? (authenticatedUser as { role?: unknown }).role
        : undefined;

      toast.success("Signed in successfully.");
      const destination = safeCallbackUrl ?? getDashboardRoute(role);
      router.replace(destination);
      router.refresh();
    } catch {
      toast.error(
        "Unable to sign in right now. Please check your credentials and try again."
      );
    } finally {
      setIsSubmittingEmail(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (isBusy) return;

    if (!isGoogleConfigured) {
      toast.error(
        "Google sign-in is not configured yet. Please sign in with your email and password."
      );
      return;
    }

    setIsSubmittingGoogle(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: safeCallbackUrl ?? "/login",
      });

      if (error) {
        toast.error("Unable to continue with Google. Please try again.");
        setIsSubmittingGoogle(false);
      }
    } catch {
      toast.error("Unable to continue with Google. Please try again.");
      setIsSubmittingGoogle(false);
    }
  };

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0.15 : 0.4, ease: "easeOut" }}
      className="w-full max-w-md rounded-3xl border border-border/80 bg-card p-6 shadow-xl shadow-forest/8 sm:p-8"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-forest text-lime shadow-sm shadow-forest/20">
          <Leaf className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
            Welcome back
          </h1>
          <p className="text-sm text-muted-foreground">
            Sign in to continue shopping with GreenBasket.
          </p>
        </div>
      </div>

      <form onSubmit={handleEmailSubmit} noValidate className="mt-6 space-y-5">
        {/* Email */}
        <div>
          <label
            htmlFor="login-email"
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
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={isBusy}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError("email");
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? "login-email-error" : undefined
              }
              className={cn(
                "h-11 w-full rounded-xl border bg-background pr-4 pl-10 text-sm text-charcoal placeholder:text-muted-foreground focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15 disabled:opacity-60",
                fieldErrors.email ? "border-destructive" : "border-input"
              )}
            />
          </div>
          {fieldErrors.email && (
            <p
              id="login-email-error"
              className="mt-1.5 text-xs font-medium text-destructive"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="login-password"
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
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              disabled={isBusy}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError("password");
              }}
              placeholder="Enter your password"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "login-password-error" : undefined
              }
              className={cn(
                "h-11 w-full rounded-xl border bg-background pr-11 pl-10 text-sm text-charcoal placeholder:text-muted-foreground focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15 disabled:opacity-60",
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
              id="login-password-error"
              className="mt-1.5 text-xs font-medium text-destructive"
            >
              {fieldErrors.password}
            </p>
          )}
        </div>

        {/* Submit */}
        <motion.div
          whileHover={shouldReduceMotion || isBusy ? undefined : { scale: 1.01 }}
          whileTap={shouldReduceMotion || isBusy ? undefined : { scale: 0.98 }}
        >
          <Button
            type="submit"
            size="lg"
            disabled={isBusy}
            className="h-12 w-full gap-2 rounded-full bg-forest text-base font-semibold text-cream shadow-md shadow-forest/20 hover:bg-forest/90 disabled:opacity-70"
          >
            {isSubmittingEmail ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Signing in...
              </>
            ) : (
              "Login"
            )}
          </Button>
        </motion.div>
      </form>

      {/* Divider */}
      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Or continue with
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      {/* Google Login */}
      <motion.div
        whileHover={shouldReduceMotion || isBusy ? undefined : { scale: 1.01 }}
        whileTap={shouldReduceMotion || isBusy ? undefined : { scale: 0.98 }}
      >
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={isBusy}
          onClick={handleGoogleLogin}
          className="h-11 w-full gap-2.5 rounded-full border-border bg-background text-sm font-semibold text-charcoal hover:bg-forest/5 hover:text-forest disabled:opacity-70"
        >
          {isSubmittingGoogle ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Connecting to Google...
            </>
          ) : (
            <>
              <GoogleIcon />
              Continue with Google
            </>
          )}
        </Button>
      </motion.div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to GreenBasket?{" "}
        <Link
          href="/register"
          className="font-semibold text-forest underline-offset-4 hover:underline"
        >
          Register
        </Link>
      </p>
    </motion.div>
  );
}
