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
    <div className="relative isolate overflow-hidden rounded-[1.5rem] border border-dashed border-forest/15 bg-gradient-to-br from-card via-card to-lime/10 px-6 py-16 text-center shadow-[0_1px_2px_rgba(23,76,53,0.04),0_18px_40px_-32px_rgba(23,76,53,0.25)] sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 right-0 -z-10 size-48 rounded-full bg-lime/20 blur-3xl"
      />
      <div className="relative flex flex-col items-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-lime/25 text-forest ring-1 ring-forest/5 shadow-xs">
          <PackageOpen className="size-8" aria-hidden="true" />
        </div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight text-charcoal">
          No products found
        </h2>
        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          {isFiltered
            ? `There are currently no grocery items available in the "${selectedCategory}" category.`
            : "There are currently no grocery items available in the catalog. Please check back soon."}
        </p>
        {isFiltered && onResetCategory && (
          <Button
            type="button"
            onClick={onResetCategory}
            className="mt-7 h-11 rounded-full bg-forest px-7 font-semibold text-cream shadow-sm shadow-forest/20 hover:bg-forest/95"
          >
            Show All Products
          </Button>
        )}
      </div>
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
      className="relative isolate overflow-hidden rounded-[1.5rem] border border-destructive/20 bg-gradient-to-br from-card via-card to-destructive/5 px-6 py-16 text-center shadow-[0_1px_2px_rgba(23,76,53,0.04),0_18px_40px_-32px_rgba(23,76,53,0.25)] sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 right-0 -z-10 size-48 rounded-full bg-destructive/10 blur-3xl"
      />
      <div className="relative flex flex-col items-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/10">
          <AlertCircle className="size-8" aria-hidden="true" />
        </div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight text-charcoal">
          Something went wrong
        </h2>
        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          {message}
        </p>
        <Button
          type="button"
          onClick={onRetry}
          className="mt-7 h-11 gap-2 rounded-full bg-forest px-7 font-semibold text-cream shadow-sm shadow-forest/20 hover:bg-forest/95"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try Again
        </Button>
      </div>
    </div>
  );
}
