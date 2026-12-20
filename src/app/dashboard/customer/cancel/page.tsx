import type { Metadata } from "next";
import { XCircle } from "lucide-react";
import { PaymentCancelView } from "@/components/checkout/payment-cancel-view";

export const metadata: Metadata = {
  title: "Checkout Cancelled — GreenBasket",
  description:
    "Your Stripe checkout session was cancelled and no payment was confirmed.",
};

interface CustomerCancelPageProps {
  searchParams: Promise<{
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

export default async function CustomerCancelPage({
  searchParams,
}: CustomerCancelPageProps) {
  const params = await searchParams;
  const orderId = getSingleParam(params.orderId);

  return (
    <div className="min-h-full bg-cream">
      <section className="border-b border-border/80 bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-destructive/20 bg-destructive/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-destructive uppercase">
            <XCircle className="size-3.5" aria-hidden="true" />
            Payment Cancelled
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl lg:text-5xl">
            Checkout Cancelled
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:mt-3 sm:text-base">
            No charge was made. You can return to checkout or review your
            orders at any time.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <PaymentCancelView orderId={orderId} />
      </section>
    </div>
  );
}
