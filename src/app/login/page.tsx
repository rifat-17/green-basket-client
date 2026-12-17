import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { auth } from "@/lib/auth";
import { getSafeCallbackUrl } from "@/lib/auth-validation";
import { getDashboardRoute } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Login — GreenBasket",
  description:
    "Sign in to your GreenBasket account to shop fresh groceries and manage your orders.",
};

interface LoginPageProps {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { callbackUrl } = await searchParams;
  const safeCallbackUrl = getSafeCallbackUrl(callbackUrl);

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    const role = (session.user as { role?: unknown }).role;
    redirect(safeCallbackUrl ?? getDashboardRoute(role));
  }

  const isGoogleConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );

  return (
    <div className="relative flex min-h-[calc(100vh-4.5rem)] items-center justify-center overflow-hidden bg-cream px-4 py-10 sm:px-6 sm:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 size-80 rounded-full bg-lime/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-forest/8 blur-3xl"
      />
      <div className="relative z-10 flex w-full justify-center">
        <LoginForm
          callbackUrl={safeCallbackUrl}
          isGoogleConfigured={isGoogleConfigured}
        />
      </div>
    </div>
  );
}
