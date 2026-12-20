"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Lock,
  PackageOpen,
  ShoppingBag,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CartItem } from "@/types/cart";
import {
  formatPrice,
  getDiscountedPrice,
  isValidImageSrc,
} from "@/types/product";

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getCheckoutItemUnitPrice(item: CartItem): number {
  return getDiscountedPrice(
    item.price,
    item.discountPercentage,
    item.discountedPrice
  );
}

export function getCheckoutItemSubtotal(item: CartItem): number {
  if (typeof item.subtotal === "number" && Number.isFinite(item.subtotal)) {
    return item.subtotal;
  }

  return roundCurrency(getCheckoutItemUnitPrice(item) * item.quantity);
}

export function getCheckoutItemStatusLabel(item: CartItem): string | null {
  if (item.isAvailable !== false) {
    return null;
  }

  const stockLimit =
    typeof item.stockQuantity === "number" &&
    Number.isFinite(item.stockQuantity)
      ? Math.max(0, Math.floor(item.stockQuantity))
      : null;

  if (stockLimit === 0) {
    return "Out of stock";
  }

  if (stockLimit !== null && stockLimit > 0 && item.quantity > stockLimit) {
    return `Only ${stockLimit} in stock`;
  }

  return "Unavailable";
}

export interface CheckoutSummaryProps {
  items: CartItem[];
  totalCount: number;
  totalPrice: number;
  hasUnavailableItems: boolean;
  formId: string;
  isSubmitting?: boolean;
}

export function CheckoutSummary({
  items,
  totalCount,
  totalPrice,
  hasUnavailableItems,
  formId,
  isSubmitting = false,
}: CheckoutSummaryProps) {
  const isCheckoutDisabled =
    items.length === 0 || hasUnavailableItems || isSubmitting;

  return (
    <aside
      aria-label="Order summary"
      className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6 lg:sticky lg:top-24"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex size-10 items-center justify-center rounded-xl bg-lime/25 text-forest">
          <ShoppingBag className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-charcoal">
            Order Summary
          </h2>
          <p className="text-xs text-muted-foreground">
            {totalCount} {totalCount === 1 ? "item" : "items"} in your basket
          </p>
        </div>
      </div>

      <ul
        aria-label="Checkout items"
        className="mt-5 divide-y divide-border/70 border-y border-border/70"
      >
        {items.map((item) => {
          const unitPrice = getCheckoutItemUnitPrice(item);
          const subtotal = getCheckoutItemSubtotal(item);
          const statusLabel = getCheckoutItemStatusLabel(item);
          const productName = item.name || "Unavailable product";
          const storeName = item.storeName || "GreenBasket";

          return (
            <li key={item.productId} className="flex gap-3 py-3.5">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted">
                {isValidImageSrc(item.image) ? (
                  <Image
                    src={item.image}
                    alt={item.imageAlt || productName}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-muted-foreground">
                    <PackageOpen className="size-5" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-charcoal">
                    {productName}
                  </p>
                  <span className="shrink-0 text-sm font-bold text-forest tabular-nums">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Store className="size-3 shrink-0" aria-hidden="true" />
                    {storeName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Qty: {item.quantity} × {formatPrice(unitPrice)}
                  </span>
                </div>

                {statusLabel && (
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">
                    <AlertCircle className="size-3" aria-hidden="true" />
                    {statusLabel}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <dl className="mt-5 space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Items</dt>
          <dd className="font-semibold text-charcoal tabular-nums">
            {totalCount} {totalCount === 1 ? "item" : "items"}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-border/70 pt-3">
          <dt className="font-semibold text-charcoal">Total</dt>
          <dd className="text-2xl font-bold text-forest tabular-nums">
            {formatPrice(totalPrice)}
          </dd>
        </div>
      </dl>

      {hasUnavailableItems && (
        <p
          role="status"
          className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs leading-relaxed text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Some items in your basket are unavailable. Return to your cart to
            adjust or remove them before placing your order.
          </span>
        </p>
      )}

      <Button
        type="submit"
        form={formId}
        size="lg"
        disabled={isCheckoutDisabled}
        className={cn(
          "mt-5 h-12 w-full gap-2 rounded-full bg-forest text-sm font-semibold text-cream shadow-md shadow-forest/20 hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-60"
        )}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Creating Order...
          </>
        ) : (
          <>
            <Lock className="size-4" aria-hidden="true" />
            Place Order
          </>
        )}
      </Button>

      <Link
        href="/dashboard/customer/cart"
        className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-forest transition-colors hover:bg-forest/5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Cart
      </Link>
    </aside>
  );
}
