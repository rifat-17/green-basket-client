import type { Metadata } from "next";
import { ShoppingBag } from "lucide-react";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Checkout — GreenBasket",
  description:
    "Confirm your delivery details and review your GreenBasket order summary.",
};

export default function CustomerCheckoutPage() {
  return (
    <div className="relative isolate min-h-full overflow-hidden bg-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 -z-10 size-[24rem] rounded-full bg-lime/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -left-24 -z-10 size-72 rounded-full bg-forest/5 blur-3xl"
      />

      <section className="border-b border-forest/10 bg-cream/70 backdrop-blur-[2px]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-forest uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] sm:text-xs">
            <ShoppingBag className="size-3.5 text-forest" aria-hidden="true" />
            Order Review
          </div>
          <h1 className="mt-4 text-3xl leading-[1.08] font-bold tracking-[-0.03em] text-charcoal sm:text-4xl lg:text-[2.75rem]">
            Checkout
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:mt-3 sm:text-base">
            Confirm your delivery details, choose a payment method, and review
            your items before placing your order.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <CheckoutView />
      </section>
    </div>
  );
}
