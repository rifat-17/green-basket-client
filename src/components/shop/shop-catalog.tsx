"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CategoryFilter } from "@/components/shop/category-filter";
import { ProductCard } from "@/components/shop/product-card";
import {
  ProductEmptyState,
  ProductErrorState,
  ProductGridSkeleton,
} from "@/components/shop/product-states";
import { fetchShopProducts } from "@/services/shop-products";
import type { Product } from "@/types/product";

function toCategorySlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ShopCatalog() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const hasAppliedInitialQueryRef = useRef<boolean>(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const categories = useMemo(() => {
    const names = Array.from(
      new Set(products.map((product) => product.category))
    ).sort((a, b) => a.localeCompare(b));

    return ["All", ...names];
  }, [products]);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === "All") {
      return products;
    }

    const selected = selectedCategory.toLowerCase();

    return products.filter(
      (product) => product.category.toLowerCase() === selected
    );
  }, [products, selectedCategory]);

  const handleSelectCategory = useCallback((category: string) => {
    hasAppliedInitialQueryRef.current = true;
    setSelectedCategory(category);
  }, []);

  const handleRetry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setIsLoading(true);
      setError(null);
      try {
        const items = await fetchShopProducts({
          signal: controller.signal,
        });
        setProducts(items);

        if (!hasAppliedInitialQueryRef.current) {
          hasAppliedInitialQueryRef.current = true;
          const rawParam =
            typeof window !== "undefined"
              ? new URLSearchParams(window.location.search).get("category")
              : null;
          const query = rawParam?.trim().toLowerCase();

          if (query) {
            const matched = items
              .map((product) => product.category)
              .find(
                (category) =>
                  category.toLowerCase() === query ||
                  toCategorySlug(category) === query
              );

            if (matched) {
              setSelectedCategory(matched);
            }
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load products. Please try again."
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
    <div className="space-y-8">
      <div className="rounded-2xl border border-border/80 bg-card/80 p-4 shadow-xs sm:p-5">
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
        />
      </div>

      {isLoading ? (
        <ProductGridSkeleton />
      ) : error ? (
        <ProductErrorState message={error} onRetry={handleRetry} />
      ) : visibleProducts.length === 0 ? (
        <ProductEmptyState
          selectedCategory={selectedCategory}
          onResetCategory={() => handleSelectCategory("All")}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
