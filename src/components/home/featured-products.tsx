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
      className="border-t border-border/70 bg-background"
    >
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: shouldReduceMotion ? 0.2 : 0.45,
          ease: "easeOut",
        }}
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3 py-1 text-xs font-semibold tracking-wide text-forest uppercase">
              <Sparkles className="size-3.5 text-forest" aria-hidden="true" />
              Fresh Picks
            </span>
            <h2
              id="featured-products-heading"
              className="mt-3 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl lg:text-4xl"
            >
              Featured Products
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Handpicked seasonal produce and everyday favorites ready for
              fast doorstep delivery.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-forest transition-colors hover:text-forest/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            View All Products
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8">
          {isLoading ? (
            <ProductGridSkeleton count={MAX_FEATURED_PRODUCTS} />
          ) : error ? (
            <ProductErrorState message={error} onRetry={handleRetry} />
          ) : featuredProducts.length === 0 ? (
            <ProductEmptyState selectedCategory="All" />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
