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
      <section className="relative isolate overflow-hidden border-b border-forest/8 bg-cream">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 -z-10 size-96 rounded-full bg-lime/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/4 -z-10 size-80 rounded-full bg-forest/5 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-11 lg:px-8 lg:py-12">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-forest uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] sm:text-xs">
            <ShoppingBag className="size-3.5 text-forest" aria-hidden="true" />
            Fresh Marketplace
          </div>
          <h1 className="mt-4 text-3xl leading-[1.08] font-bold tracking-[-0.035em] text-charcoal sm:text-4xl lg:text-5xl">
            Shop Fresh Groceries
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Explore farm-fresh produce, seasonal fruits, artisan bakery goods,
            and everyday kitchen essentials delivered to your doorstep.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-9 lg:px-8 lg:py-10">
        <ShopCatalog />
      </section>
    </div>
  );
}
