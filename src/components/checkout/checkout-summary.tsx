"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Lock,
  PackageOpen,
  ShieldCheck,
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

function CheckoutSummaryThumbnail({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-forest/10 bg-gradient-to-br from-lime/15 via-cream to-card">
      {isValidImageSrc(src) && !hasError ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="56px"
          className="object-cover"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="flex size-full items-center justify-center text-muted-foreground">
          <PackageOpen className="size-5 text-forest/45" aria-hidden="true" />
        </div>
      )}
    </div>
  );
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

  const totalSavings = roundCurrency(
    items.reduce((sum, item) => {
      const unitPrice = getCheckoutItemUnitPrice(item);
      if (item.price > unitPrice) {
        return sum + (item.price - unitPrice) * item.quantity;
      }
      return sum;
    }, 0)
  );

  return (
    <aside
      aria-label="Order summary"
      className="overflow-hidden rounded-[2rem] border border-forest/10 bg-card shadow-[0_2px_4px_rgba(23,76,53,0.04),0_24px_60px_-36px_rgba(23,76,53,0.32)] lg:sticky lg:top-24"
    >
      <div className="border-b border-forest/10 bg-gradient-to-br from-lime/20 via-card to-card px-5 py-4 sm:px-6 sm:py-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-lime/30 text-forest ring-1 ring-forest/10">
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
      </div>

      <div className="p-5 sm:p-6">
        <ul
          aria-label="Checkout items"
          className="max-h-80 divide-y divide-forest/10 overflow-y-auto border-b border-forest/10 pr-1"
        >
          {items.map((item) => {
            const unitPrice = getCheckoutItemUnitPrice(item);
            const subtotal = getCheckoutItemSubtotal(item);
            const hasDiscount = unitPrice < item.price;
            const statusLabel = getCheckoutItemStatusLabel(item);
            const productName = item.name || "Unavailable product";
            const storeName = item.storeName || "GreenBasket";

            return (
              <li key={item.productId} className="flex gap-3 py-3.5 first:pt-0">
                <CheckoutSummaryThumbnail
                  src={item.image}
                  alt={item.imageAlt || productName}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-2 text-sm leading-snug font-semibold text-charcoal">
                      {productName}
                    </p>
                    <span className="shrink-0 text-sm font-bold text-forest tabular-nums">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Store className="size-3 shrink-0 text-forest" aria-hidden="true" />
                      <span className="truncate">{storeName}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {item.quantity} × {formatPrice(unitPrice)}
                    </span>
                    {hasDiscount && (
                      <span className="text-[11px] line-through tabular-nums opacity-75">
                        {formatPrice(item.price)}
                      </span>
                    )}
                  </div>

                  {statusLabel && (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-destructive/20 bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">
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
          {totalSavings > 0 && (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Discount savings</dt>
              <dd className="font-semibold text-forest tabular-nums">
                -{formatPrice(totalSavings)}
              </dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4 border-t border-forest/10 pt-3.5">
            <dt className="font-semibold text-charcoal">Total</dt>
            <dd className="text-2xl font-bold tracking-tight text-forest tabular-nums sm:text-[1.75rem]">
              {formatPrice(totalPrice)}
            </dd>
          </div>
        </dl>

        {hasUnavailableItems && (
          <p
            role="status"
            className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-xs leading-relaxed text-destructive"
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
            "mt-5 h-12 w-full gap-2 rounded-full bg-forest text-sm font-semibold text-cream shadow-[0_10px_24px_-12px_rgba(23,76,53,0.65)] hover:bg-forest/95 disabled:cursor-not-allowed disabled:opacity-60"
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
              <span>
                Place Order{" "}
                <span className="opacity-85 tabular-nums">
                  • {formatPrice(totalPrice)}
                </span>
              </span>
            </>
          )}
        </Button>

        <Link
          href="/dashboard/customer/cart"
          className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-forest transition-colors hover:bg-lime/20 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Cart
        </Link>

        <div className="mt-4 flex items-center justify-center gap-2 border-t border-forest/10 pt-4 text-center text-xs text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-forest" aria-hidden="true" />
          <span>Encrypted checkout &amp; instant order confirmation.</span>
        </div>
      </div>
    </aside>
  );
}
