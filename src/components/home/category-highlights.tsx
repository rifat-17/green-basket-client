"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  LayoutGrid,
  PackageOpen,
  RefreshCw,
  ShoppingBasket,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { fetchActiveCategories } from "@/services/categories";
import type { Category } from "@/types/category";
import { isValidImageSrc } from "@/types/product";

const CONFIGURED_IMAGE_HOSTS = new Set(["placehold.co", "res.cloudinary.com"]);

function isConfiguredImageSrc(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    const parsed = new URL(src);
    return parsed.protocol === "https:" && CONFIGURED_IMAGE_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

function CategoryCardImage({
  src,
  alt,
}: {
  src: string | null | undefined;
  alt: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (!isValidImageSrc(src) || hasError) {
    return (
      <div className="flex size-full items-center justify-center bg-lime/20 text-forest">
        <ShoppingBasket className="size-9" aria-hidden="true" />
      </div>
    );
  }

  const trimmedSrc = src.trim();

  return (
    <Image
      src={trimmedSrc}
      alt={alt}
      fill
      unoptimized={!isConfiguredImageSrc(trimmedSrc)}
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
      className="object-cover transition-transform duration-300 group-hover:scale-105"
      onError={() => setHasError(true)}
    />
  );
}

function CategoryGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      aria-label="Loading categories"
      aria-busy="true"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm"
        >
          <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
          <div className="flex items-center justify-between gap-2 p-4">
            <div className="h-5 w-2/3 animate-pulse rounded-md bg-muted" />
            <div className="size-4 animate-pulse rounded-full bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CategoryHighlights() {
  const shouldReduceMotion = useReducedMotion();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const handleRetry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await fetchActiveCategories(controller.signal);
        setCategories(data.filter((category) => category.isActive !== false));
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load categories right now. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadCategories();

    return () => controller.abort();
  }, [reloadToken]);

  return (
    <section
      aria-labelledby="shop-by-category-heading"
      className="border-t border-border/70 bg-cream"
    >
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: shouldReduceMotion ? 0.2 : 0.45,
          ease: "easeOut",
        }}
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3 py-1 text-xs font-semibold tracking-wide text-forest uppercase">
              <LayoutGrid className="size-3.5 text-forest" aria-hidden="true" />
              Browse products
            </span>
            <h2
              id="shop-by-category-heading"
              className="mt-3 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl lg:text-4xl"
            >
              Shop by Category
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Explore fresh produce, orchard fruits, and daily pantry staples
              curated from local stores.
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
            <CategoryGridSkeleton />
          ) : error ? (
            <div
              role="alert"
              className="flex flex-col items-center justify-center rounded-3xl border border-destructive/25 bg-card px-6 py-12 text-center"
            >
              <div className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                <AlertCircle className="size-6" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-lg font-bold text-charcoal">
                Could not load categories
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                {error}
              </p>
              <Button
                type="button"
                onClick={handleRetry}
                className="mt-5 h-10 gap-2 rounded-full bg-forest px-6 font-semibold text-cream hover:bg-forest/90"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try Again
              </Button>
            </div>
          ) : categories.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-12 text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-lime/25 text-forest">
                <PackageOpen className="size-6" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-lg font-bold text-charcoal">
                No categories available
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                Categories are being updated. You can still browse all
                available groceries in our shop.
              </p>
              <Link
                href="/shop"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream transition-colors hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Browse Shop
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
              {categories.map((category, index) => (
                <motion.div
                  key={category._id}
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.15 : 0.35,
                    delay: shouldReduceMotion
                      ? 0
                      : Math.min(index * 0.04, 0.24),
                    ease: "easeOut",
                  }}
                  whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                >
                  <Link
                    href={`/shop?category=${encodeURIComponent(category.slug)}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-shadow duration-200 hover:border-forest/30 hover:shadow-md hover:shadow-forest/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-muted">
                      <CategoryCardImage
                        src={category.image}
                        alt={`${category.name} groceries`}
                      />
                    </div>

                    <div className="flex flex-1 items-center justify-between gap-2 p-3.5 sm:p-4">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-charcoal transition-colors group-hover:text-forest sm:text-base">
                          {category.name}
                        </h3>
                        {/* <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                          Shop aisle
                        </p> */}
                      </div>
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-forest transition-colors group-hover:bg-forest group-hover:text-cream">
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </section>
  );
}
