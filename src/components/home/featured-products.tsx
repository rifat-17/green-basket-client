"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { ProductCard } from "@/components/shop/product-card";
import {
  ProductEmptyState,
  ProductErrorState,
  ProductGridSkeleton,
} from "@/components/shop/product-states";
import { fetchShopProducts } from "@/services/shop-products";
import type { Product } from "@/types/product";

const MAX_FEATURED_PRODUCTS = 8;

export function FeaturedProducts() {
  const shouldReduceMotion = useReducedMotion();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const featuredProducts = useMemo(
    () =>
      products
        .filter((product) => product.isAvailable)
        .slice(0, MAX_FEATURED_PRODUCTS),
    [products]
  );

  const handleRetry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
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
            : "Unable to load featured products. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadProducts();

    return () => controller.abort();
  }, [reloadToken]);

  return (
    <section
      aria-labelledby="featured-products-heading"
      className="relative isolate overflow-hidden border-t border-forest/8 bg-background"
    >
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
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 -left-24 -z-10 size-80 rounded-full bg-lime/10 blur-3xl"
        />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-forest uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] sm:text-xs">
              <Sparkles className="size-3.5 text-forest" aria-hidden="true" />
              Fresh Picks
            </span>
            <h2
              id="featured-products-heading"
              className="mt-4 text-3xl leading-[1.08] font-bold tracking-[-0.03em] text-charcoal sm:text-4xl lg:text-[2.75rem]"
            >
              Featured Products
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Handpicked seasonal produce and everyday favorites ready for
              fast doorstep delivery.
            </p>
          </div>

          <Link
            href="/shop"
            className="group inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-full border border-forest/15 bg-card px-4 text-sm font-semibold text-forest shadow-xs shadow-forest/5 transition-all duration-200 hover:border-forest hover:bg-forest hover:text-cream focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            View All Products
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <ProductGridSkeleton count={MAX_FEATURED_PRODUCTS} />
          ) : error ? (
            <ProductErrorState message={error} onRetry={handleRetry} />
          ) : featuredProducts.length === 0 ? (
            <ProductEmptyState selectedCategory="All" />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {featuredProducts.map((product, index) => (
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
