"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Percent, Tag } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { ProductCard } from "@/components/shop/product-card";
import {
  ProductErrorState,
  ProductGridSkeleton,
} from "@/components/shop/product-states";
import { fetchShopProducts } from "@/services/shop-products";
import type { Product } from "@/types/product";

const MAX_SPECIAL_OFFERS = 8;

function isValidOffer(product: Product): boolean {
  return (
    typeof product.discountedPrice === "number" &&
    product.discountedPrice > 0 &&
    product.discountedPrice < product.price &&
    typeof product.discountPercentage === "number" &&
    product.discountPercentage > 0
  );
}

export function SpecialOffers() {
  const shouldReduceMotion = useReducedMotion();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const offerProducts = useMemo(
    () => products.filter(isValidOffer).slice(0, MAX_SPECIAL_OFFERS),
    [products]
  );

  const handleRetry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOffers() {
      setIsLoading(true);
      setError(null);

      try {
        const items = await fetchShopProducts({ signal: controller.signal });
        setProducts(items);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load special offers right now. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadOffers();

    return () => controller.abort();
  }, [reloadToken]);

  return (
    <section
      aria-labelledby="special-offers-heading"
      className="relative isolate overflow-hidden border-t border-forest/8 bg-secondary/45"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 -z-10 size-96 rounded-full bg-lime/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 -z-10 size-80 rounded-full bg-forest/5 blur-3xl"
      />
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: shouldReduceMotion ? 0.2 : 0.45,
          ease: "easeOut",
        }}
        className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/35 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-forest uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] sm:text-xs">
              <Percent className="size-3.5 text-forest" aria-hidden="true" />
              Limited-Time Savings
            </span>
            <h2
              id="special-offers-heading"
              className="mt-4 text-3xl leading-[1.08] font-bold tracking-[-0.03em] text-charcoal sm:text-4xl lg:text-[2.75rem]"
            >
              Special Offers
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Save on fresh produce, pantry staples, and local store favorites
              with our latest markdowns.
            </p>
          </div>

          <Link
            href="/shop"
            className="group inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-full border border-forest/15 bg-card px-4 text-sm font-semibold text-forest shadow-xs shadow-forest/5 transition-all duration-200 hover:border-forest hover:bg-forest hover:text-cream focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Shop Now
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <ProductGridSkeleton count={MAX_SPECIAL_OFFERS} />
          ) : error ? (
            <ProductErrorState message={error} onRetry={handleRetry} />
          ) : offerProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-border bg-card/80 px-6 py-14 text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-lime/25 text-forest">
                <Tag className="size-6" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-lg font-bold text-charcoal">
                No special offers right now
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                Check back soon for fresh seasonal discounts, or explore all
                available groceries in our shop.
              </p>
              <Link
                href="/shop"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream transition-colors hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Shop Now
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {offerProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  showAddToCart
                  showStore
                />
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </section>
  );
}
