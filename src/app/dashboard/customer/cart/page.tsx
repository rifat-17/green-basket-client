import type { Metadata } from "next";
import { ShoppingCart } from "lucide-react";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "My Cart — GreenBasket",
  description:
    "Review your GreenBasket groceries, update quantities, and proceed to checkout.",
};

export default function CustomerCartPage() {
  return (
    <div className="min-h-full bg-cream">
      <section className="border-b border-border/80 bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-lime/25 px-3.5 py-1 text-xs font-semibold tracking-wide text-forest uppercase">
            <ShoppingCart className="size-3.5 text-forest" aria-hidden="true" />
            Your Basket
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl lg:text-5xl">
            Shopping Cart
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:mt-3 sm:text-base">
            Review your fresh picks, adjust quantities, and head to checkout
            when your basket is ready.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <CartView />
      </section>
    </div>
  );
}
