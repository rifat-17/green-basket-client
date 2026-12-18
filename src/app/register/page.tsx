import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/register-form";
import { auth } from "@/lib/auth";
import { getDashboardRoute } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Register — GreenBasket",
  description:
    "Create your GreenBasket account as a customer or store manager.",
};

export default async function RegisterPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    const role = (session.user as { role?: unknown }).role;
    redirect(getDashboardRoute(role));
  }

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
        <RegisterForm />
      </div>
    </div>
  );
}
