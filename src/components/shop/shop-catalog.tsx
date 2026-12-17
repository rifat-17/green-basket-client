"use client";

import { useCallback, useEffect, useState } from "react";
import { CategoryFilter } from "@/components/shop/category-filter";
import { ProductCard } from "@/components/shop/product-card";
import {
  ProductEmptyState,
  ProductErrorState,
  ProductGridSkeleton,
} from "@/components/shop/product-states";
import {
  fetchShopProducts,
  getShopCategories,
} from "@/services/shop-products";
import type { Product } from "@/types/product";

export function ShopCatalog() {
  const categories = getShopCategories();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const handleSelectCategory = useCallback((category: string) => {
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
          category: selectedCategory,
          signal: controller.signal,
        });
        setProducts(items);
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
  }, [selectedCategory, reloadToken]);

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
      ) : products.length === 0 ? (
        <ProductEmptyState
          selectedCategory={selectedCategory}
          onResetCategory={() => handleSelectCategory("All")}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
