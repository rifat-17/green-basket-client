import type { Metadata } from "next";
import { ShoppingBag } from "lucide-react";
import { ShopCatalog } from "@/components/shop/shop-catalog";

export const metadata: Metadata = {
  title: "Shop — GreenBasket",
  description:
    "Browse fresh organic vegetables, seasonal fruits, bakery items, and everyday groceries on GreenBasket.",
};

export default function ShopPage() {
  return (
    <div className="min-h-full bg-cream">
      <section className="border-b border-border/80 bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-lime/25 px-3.5 py-1 text-xs font-semibold tracking-wide text-forest uppercase">
            <ShoppingBag className="size-3.5 text-forest" aria-hidden="true" />
            Fresh Marketplace
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl lg:text-5xl">
            Shop Fresh Groceries
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:mt-3 sm:text-base">
            Explore farm-fresh produce, seasonal fruits, artisan bakery goods,
            and everyday kitchen essentials delivered to your doorstep.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <ShopCatalog />
      </section>
    </div>
  );
}
