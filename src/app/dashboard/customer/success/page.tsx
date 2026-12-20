import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { PaymentSuccessView } from "@/components/checkout/payment-success-view";

export const metadata: Metadata = {
  title: "Payment Status — GreenBasket",
  description:
    "Verify your GreenBasket Stripe payment and view your order confirmation.",
};

interface CustomerSuccessPageProps {
  searchParams: Promise<{
    session_id?: string | string[];
    orderId?: string | string[];
  }>;
}

function getSingleParam(value: string | string[] | undefined): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || null;
  }
  if (Array.isArray(value) && typeof value[0] === "string") {
    const trimmed = value[0].trim();
    return trimmed || null;
  }
  return null;
}

export default async function CustomerSuccessPage({
  searchParams,
}: CustomerSuccessPageProps) {
  const params = await searchParams;
  const orderId = getSingleParam(params.orderId);
  const sessionId = getSingleParam(params.session_id);

  return (
    <div className="min-h-full bg-cream">
      <section className="border-b border-border/80 bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-lime/25 px-3.5 py-1 text-xs font-semibold tracking-wide text-forest uppercase">
            <CheckCircle2 className="size-3.5 text-forest" aria-hidden="true" />
            Payment Verification
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl lg:text-5xl">
            Order Confirmation
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:mt-3 sm:text-base">
            We confirm your payment directly with our server before finalizing
            your order.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <PaymentSuccessView orderId={orderId} sessionId={sessionId} />
      </section>
    </div>
  );
}
