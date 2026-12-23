"use client";

import { AlertCircle, PackageOpen, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      aria-label="Loading products"
      aria-busy="true"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col overflow-hidden rounded-[1.5rem] border border-border/70 bg-card shadow-[0_1px_2px_rgba(23,76,53,0.04),0_12px_30px_-24px_rgba(23,76,53,0.28)]"
        >
          <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
          <div className="flex flex-1 flex-col p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="h-3.5 w-20 animate-pulse rounded-full bg-muted" />
              <div className="h-3.5 w-14 animate-pulse rounded-full bg-muted" />
            </div>
            <div className="mt-3 h-5 w-3/4 animate-pulse rounded-md bg-muted" />
            <div className="mt-6 h-6 w-20 animate-pulse rounded-md bg-muted" />
            <div className="mt-4 h-10 w-full animate-pulse rounded-full bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export interface ProductEmptyStateProps {
  selectedCategory: string;
  onResetCategory?: () => void;
}

export function ProductEmptyState({
  selectedCategory,
  onResetCategory,
}: ProductEmptyStateProps) {
  const isFiltered = selectedCategory !== "All";

  return (
    <div className="flex flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-border bg-card/70 px-6 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-lime/25 text-forest">
        <PackageOpen className="size-7" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-charcoal">
        No products found
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {isFiltered
          ? `There are currently no grocery items available in the "${selectedCategory}" category.`
          : "There are currently no grocery items available in the catalog. Please check back soon."}
      </p>
      {isFiltered && onResetCategory && (
        <Button
          type="button"
          onClick={onResetCategory}
          className="mt-6 h-10 rounded-full bg-forest px-6 font-semibold text-cream hover:bg-forest/90"
        >
          Show All Products
        </Button>
      )}
    </div>
  );
}

export interface ProductErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export function ProductErrorState({
  message = "We could not load the grocery catalog right now. Please try again.",
  onRetry,
}: ProductErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[1.5rem] border border-destructive/25 bg-card px-6 py-16 text-center"
    >
      <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertCircle className="size-7" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-charcoal">
        Something went wrong
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      <Button
        type="button"
        onClick={onRetry}
        className="mt-6 h-10 gap-2 rounded-full bg-forest px-6 font-semibold text-cream hover:bg-forest/90"
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        Try Again
      </Button>
    </div>
  );
}
