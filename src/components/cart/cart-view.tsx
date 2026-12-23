"use client";

import { useCallback, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Minus,
  PackageOpen,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
} from "lucide-react";
import { ProductErrorState } from "@/components/shop/product-states";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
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

function getCartItemUnitPrice(item: CartItem): number {
  return getDiscountedPrice(
    item.price,
    item.discountPercentage,
    item.discountedPrice
  );
}

function getCartItemSubtotal(item: CartItem): number {
  if (typeof item.subtotal === "number" && Number.isFinite(item.subtotal)) {
    return item.subtotal;
  }

  return roundCurrency(getCartItemUnitPrice(item) * item.quantity);
}

interface ItemAvailability {
  isUnavailable: boolean;
  isStockInsufficient: boolean;
  canDecrease: boolean;
  canIncrease: boolean;
  statusLabel: string | null;
  stockLimit: number | null;
}

function getItemAvailability(item: CartItem): ItemAvailability {
  const stockLimit =
    typeof item.stockQuantity === "number" &&
    Number.isFinite(item.stockQuantity)
      ? Math.max(0, Math.floor(item.stockQuantity))
      : null;
  const isUnavailable = item.isAvailable === false;
  const isStockInsufficient =
    stockLimit !== null && stockLimit > 0 && item.quantity > stockLimit;
  const isOutOfStock = stockLimit === 0;

  const canDecrease =
    !isOutOfStock &&
    item.quantity > 1 &&
    (!isUnavailable || isStockInsufficient);
  const canIncrease =
    !isOutOfStock &&
    !isUnavailable &&
    (stockLimit === null || item.quantity < stockLimit);

  let statusLabel: string | null = null;

  if (isUnavailable) {
    if (isOutOfStock) {
      statusLabel = "Out of stock";
    } else if (isStockInsufficient) {
      statusLabel = `Only ${stockLimit} in stock`;
    } else {
      statusLabel = "Unavailable";
    }
  }

  return {
    isUnavailable,
    isStockInsufficient,
    canDecrease,
    canIncrease,
    statusLabel,
    stockLimit,
  };
}

function CartLoadingSkeleton() {
  return (
    <div
      aria-label="Loading cart"
      aria-busy="true"
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_376px] lg:items-start"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-5 w-36 animate-pulse rounded-full bg-muted" />
          <div className="h-9 w-24 animate-pulse rounded-full bg-muted" />
        </div>
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="rounded-[1.5rem] border border-forest/10 bg-card p-4 shadow-[0_1px_2px_rgba(23,76,53,0.04),0_14px_34px_-28px_rgba(23,76,53,0.28)] sm:p-5"
          >
            <div className="flex gap-4">
              <div className="size-20 shrink-0 animate-pulse rounded-2xl bg-muted sm:size-28" />
              <div className="flex-1 space-y-3">
                <div className="h-5 w-2/3 animate-pulse rounded-md bg-muted" />
                <div className="h-4 w-1/3 animate-pulse rounded-md bg-muted" />
                <div className="flex items-center justify-between gap-4 pt-3">
                  <div className="h-10 w-28 animate-pulse rounded-full bg-muted" />
                  <div className="h-8 w-20 animate-pulse rounded-md bg-muted" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[2rem] border border-forest/10 bg-card p-6 shadow-[0_2px_4px_rgba(23,76,53,0.04),0_24px_60px_-36px_rgba(23,76,53,0.28)]">
        <div className="h-6 w-40 animate-pulse rounded-md bg-muted" />
        <div className="mt-6 space-y-4">
          <div className="h-4 w-full animate-pulse rounded-md bg-muted" />
          <div className="h-4 w-2/3 animate-pulse rounded-md bg-muted" />
          <div className="h-12 w-full animate-pulse rounded-full bg-muted" />
          <div className="h-4 w-1/2 animate-pulse rounded-md bg-muted" />
        </div>
      </div>
    </div>
  );
}

function CartEmptyState() {
  return (
    <div className="relative isolate overflow-hidden rounded-[2rem] border border-dashed border-forest/15 bg-gradient-to-br from-card via-card to-lime/10 px-6 py-16 text-center shadow-[0_1px_2px_rgba(23,76,53,0.04),0_18px_40px_-32px_rgba(23,76,53,0.25)] sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 right-0 -z-10 size-48 rounded-full bg-lime/20 blur-3xl"
      />
      <div className="relative flex flex-col items-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-lime/25 text-forest ring-1 ring-forest/5 shadow-xs">
          <ShoppingBag className="size-8" aria-hidden="true" />
        </div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight text-charcoal">
          Your cart is empty
        </h2>
        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          Your basket is waiting to be filled with fresh groceries. Explore the
          marketplace to find something delicious.
        </p>
        <Link
          href="/shop"
          className={cn(
            buttonVariants({ size: "lg" }),
            "mt-7 h-11 gap-2 rounded-full bg-forest px-7 font-semibold text-cream shadow-sm shadow-forest/20 hover:bg-forest/95"
          )}
        >
          <ShoppingBag className="size-4" aria-hidden="true" />
          Start Shopping
        </Link>
      </div>
    </div>
  );
}

interface CartItemCardProps {
  item: CartItem;
  onDecrease: (productId: string, quantity: number) => void;
  onIncrease: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
}

function CartItemCard({
  item,
  onDecrease,
  onIncrease,
  onRemove,
}: CartItemCardProps) {
  const [hasImageError, setHasImageError] = useState(false);
  const unitPrice = getCartItemUnitPrice(item);
  const subtotal = getCartItemSubtotal(item);
  const hasDiscount = unitPrice < item.price;
  const discountPercentage =
    typeof item.discountPercentage === "number" && item.discountPercentage > 0
      ? item.discountPercentage
      : hasDiscount && item.price > 0
        ? Math.round(((item.price - unitPrice) / item.price) * 100)
        : 0;
  const availability = getItemAvailability(item);
  const productName = item.name || "Unavailable product";
  const storeName = item.storeName || "GreenBasket";
  const unit = item.unit || "Unit unavailable";
  const canOpenProduct = item.isAvailable !== false;
  const isLowStock =
    !availability.isUnavailable &&
    availability.stockLimit !== null &&
    availability.stockLimit > 0 &&
    availability.stockLimit <= 5;
  const decreaseTarget =
    availability.isStockInsufficient && availability.stockLimit !== null
      ? availability.stockLimit
      : item.quantity - 1;

  let availabilityMessage = item.unavailableReason;

  if (availability.stockLimit === 0) {
    availabilityMessage = "Out of stock — remove this item to continue";
  } else if (!availabilityMessage && availability.isStockInsufficient) {
    availabilityMessage = `Only ${availability.stockLimit} available in stock. Reduce the quantity to continue.`;
  }

  if (!availabilityMessage) {
    availabilityMessage =
      "This item is currently unavailable. Remove it to continue with the rest of your basket.";
  }

  const productHref = `/shop/${encodeURIComponent(item.productId)}`;

  return (
    <article
      className={cn(
        "group rounded-[1.5rem] border bg-card p-4 shadow-[0_1px_2px_rgba(23,76,53,0.04),0_14px_34px_-28px_rgba(23,76,53,0.3)] transition-[border-color,box-shadow] duration-200 sm:p-5",
        availability.isUnavailable
          ? "border-destructive/35 bg-destructive/[0.015]"
          : "border-forest/10 hover:border-forest/20 hover:shadow-[0_18px_40px_-28px_rgba(23,76,53,0.36)]"
      )}
    >
      <div className="flex gap-3.5 sm:gap-5">
        {canOpenProduct ? (
          <Link
            href={productHref}
            aria-label={`View ${productName}`}
            className="relative size-22 shrink-0 overflow-hidden rounded-2xl border border-forest/10 bg-gradient-to-br from-lime/15 via-cream to-card focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:size-28"
          >
            {isValidImageSrc(item.image) && !hasImageError ? (
              <Image
                src={item.image}
                alt={item.imageAlt || productName}
                fill
                sizes="(max-width: 640px) 88px, 112px"
                className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                onError={() => setHasImageError(true)}
              />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <PackageOpen className="size-8 text-forest/45" aria-hidden="true" />
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-forest/5 ring-inset"
            />
            {discountPercentage > 0 && (
              <span className="absolute top-1.5 left-1.5 rounded-full bg-lime px-2 py-0.5 text-[10px] font-bold text-charcoal shadow-xs ring-1 ring-charcoal/5">
                -{discountPercentage}%
              </span>
            )}
          </Link>
        ) : (
          <div className="relative size-22 shrink-0 overflow-hidden rounded-2xl border border-destructive/20 bg-muted/70 sm:size-28">
            {isValidImageSrc(item.image) && !hasImageError ? (
              <Image
                src={item.image}
                alt={item.imageAlt || productName}
                fill
                sizes="(max-width: 640px) 88px, 112px"
                className="object-cover object-center opacity-70 grayscale-[35%]"
                onError={() => setHasImageError(true)}
              />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <PackageOpen className="size-8" aria-hidden="true" />
              </div>
            )}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-base leading-snug font-bold tracking-tight text-charcoal sm:text-lg">
                {canOpenProduct ? (
                  <Link
                    href={productHref}
                    className="rounded-sm transition-colors hover:text-forest focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {productName}
                  </Link>
                ) : (
                  productName
                )}
              </h2>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground sm:text-sm">
                <span className="inline-flex items-center gap-1.5 font-medium text-charcoal/80">
                  <Store className="size-3.5 shrink-0 text-forest" aria-hidden="true" />
                  <span className="truncate">{storeName}</span>
                </span>
                <span className="text-border" aria-hidden="true">
                  •
                </span>
                <span>Unit: {unit}</span>
              </div>
            </div>

            {availability.statusLabel && (
              <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-destructive/20 bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive">
                <AlertCircle className="size-3.5" aria-hidden="true" />
                {availability.statusLabel}
              </span>
            )}
          </div>

          {availability.isUnavailable && (
            <p
              role="status"
              className="mt-3 flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs leading-relaxed text-destructive sm:text-sm"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{availabilityMessage}</span>
            </p>
          )}

          <div className="mt-4 flex flex-col gap-3.5 border-t border-forest/10 pt-3.5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.08em] text-muted-foreground uppercase">
                Unit price
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-base font-bold text-forest tabular-nums sm:text-lg">
                  {formatPrice(unitPrice)}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-muted-foreground line-through tabular-nums">
                    {formatPrice(item.price)}
                  </span>
                )}
                {discountPercentage > 0 && (
                  <span className="rounded-full bg-lime/35 px-2 py-0.5 text-[10px] font-bold text-forest">
                    Save {discountPercentage}%
                  </span>
                )}
              </div>
              {availability.stockLimit !== null &&
                availability.stockLimit > 0 && (
                  <p
                    className={cn(
                      "mt-1 text-xs font-medium",
                      isLowStock ? "text-amber-700" : "text-muted-foreground"
                    )}
                  >
                    {isLowStock
                      ? `Only ${availability.stockLimit} left in stock`
                      : `${availability.stockLimit} available`}
                  </p>
                )}
            </div>

            <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-end">
              <p className="text-[11px] font-bold tracking-[0.08em] text-muted-foreground uppercase">
                Quantity
              </p>
              <div className="inline-flex h-10 items-center gap-0.5 rounded-full border border-forest/15 bg-cream/70 px-1 shadow-[0_1px_2px_rgba(23,76,53,0.04)]">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Decrease quantity of ${productName}`}
                  disabled={!availability.canDecrease}
                  onClick={() => onDecrease(item.productId, decreaseTarget)}
                  className="size-8 rounded-full text-charcoal hover:bg-lime/30 hover:text-forest disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="size-3.5" aria-hidden="true" />
                </Button>
                <span
                  aria-live="polite"
                  className="min-w-8 px-1 text-center text-sm font-bold text-charcoal tabular-nums"
                >
                  {item.quantity}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Increase quantity of ${productName}`}
                  disabled={!availability.canIncrease}
                  onClick={() => onIncrease(item.productId, item.quantity + 1)}
                  className="size-8 rounded-full text-charcoal hover:bg-lime/30 hover:text-forest disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-forest/10 pt-3.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onRemove(item.productId)}
              className="h-9 gap-1.5 rounded-full px-3 text-xs font-semibold text-destructive/90 hover:bg-destructive/10 hover:text-destructive sm:text-sm"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Remove
            </Button>

            <div className="text-right">
              <p className="text-[11px] font-bold tracking-[0.08em] text-muted-foreground uppercase">
                Subtotal
              </p>
              <p className="mt-0.5 text-lg font-bold text-forest tabular-nums sm:text-xl">
                {formatPrice(subtotal)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

interface CartSummaryProps {
  totalCount: number;
  totalPrice: number;
  totalSavings: number;
  hasUnavailableItems: boolean;
}

function CartSummary({
  totalCount,
  totalPrice,
  totalSavings,
  hasUnavailableItems,
}: CartSummaryProps) {
  return (
    <aside
      aria-label="Cart summary"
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
              Ready for doorstep delivery
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Total quantity</dt>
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
            <dt className="font-semibold text-charcoal">Total price</dt>
            <dd className="text-2xl font-bold tracking-tight text-forest tabular-nums sm:text-[1.75rem]">
              {formatPrice(totalPrice)}
            </dd>
          </div>
        </dl>

        {hasUnavailableItems && (
          <p
            id="checkout-unavailable-reason"
            role="status"
            className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-xs leading-relaxed text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              Checkout is unavailable because one or more items are unavailable
              or exceed available stock. Adjust or remove them to proceed.
            </span>
          </p>
        )}

        {hasUnavailableItems ? (
          <button
            type="button"
            disabled
            aria-describedby="checkout-unavailable-reason"
            className={cn(
              buttonVariants({ size: "lg" }),
              "mt-5 h-12 w-full gap-2 rounded-full bg-forest text-sm font-semibold text-cream shadow-[0_10px_24px_-12px_rgba(23,76,53,0.65)] hover:bg-forest/95 disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
            )}
          >
            Proceed to Checkout
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <Link
            href="/dashboard/customer/checkout"
            className={cn(
              buttonVariants({ size: "lg" }),
              "mt-5 h-12 w-full gap-2 rounded-full bg-forest text-sm font-semibold text-cream shadow-[0_10px_24px_-12px_rgba(23,76,53,0.65)] hover:bg-forest/95"
            )}
          >
            Proceed to Checkout
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}

        <Link
          href="/shop"
          className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-forest transition-colors hover:bg-lime/20 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Continue Shopping
        </Link>

        <div className="mt-4 flex items-center justify-center gap-2 border-t border-forest/10 pt-4 text-center text-xs text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-forest" aria-hidden="true" />
          <span>
            Confirm delivery details &amp; payment on the checkout page.
          </span>
        </div>
      </div>
    </aside>
  );
}

export function CartView() {
  const {
    items,
    totalCount,
    isHydrated,
    isLoading,
    error,
    updateQuantity,
    removeItem,
    clearCart,
    refreshCart,
  } = useCart();

  const totalPrice = useMemo(
    () =>
      roundCurrency(
        items.reduce((sum, item) => sum + getCartItemSubtotal(item), 0)
      ),
    [items]
  );
  const totalSavings = useMemo(
    () =>
      roundCurrency(
        items.reduce((sum, item) => {
          const unitPrice = getCartItemUnitPrice(item);
          if (item.price > unitPrice) {
            return sum + (item.price - unitPrice) * item.quantity;
          }
          return sum;
        }, 0)
      ),
    [items]
  );
  const hasUnavailableItems = useMemo(
    () => items.some((item) => item.isAvailable === false),
    [items]
  );

  const handleRetry = useCallback(() => {
    void refreshCart();
  }, [refreshCart]);

  if (!isHydrated || isLoading) {
    return <CartLoadingSkeleton />;
  }

  if (error && items.length === 0) {
    return <ProductErrorState message={error} onRetry={handleRetry} />;
  }

  if (items.length === 0) {
    return <CartEmptyState />;
  }

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <p>{error}</p>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_376px] lg:items-start">
        <section aria-label="Cart items" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-charcoal/80">
              {items.length} {items.length === 1 ? "product" : "products"} in
              your basket
              <span className="ml-1.5 font-normal text-muted-foreground">
                ({totalCount} {totalCount === 1 ? "unit" : "units"})
              </span>
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearCart}
              className="h-9 gap-1.5 rounded-full border border-forest/10 bg-card/80 px-3.5 text-xs font-semibold text-muted-foreground shadow-[0_1px_2px_rgba(23,76,53,0.03)] hover:border-destructive/25 hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Clear cart
            </Button>
          </div>
          {items.map((item) => (
            <CartItemCard
              key={item.productId}
              item={item}
              onDecrease={updateQuantity}
              onIncrease={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </section>

        <CartSummary
          totalCount={totalCount}
          totalPrice={totalPrice}
          totalSavings={totalSavings}
          hasUnavailableItems={hasUnavailableItems}
        />
      </div>
    </div>
  );
}
