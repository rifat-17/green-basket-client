"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  MapPin,
  Minus,
  PackageOpen,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Sprout,
  Store,
  Tag,
  Truck,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { cn } from "@/lib/utils";
import {
  formatPrice,
  getDiscountedPrice,
  isValidImageSrc,
  type Product,
} from "@/types/product";

export interface ProductDetailsProps {
  product: Product;
}

export function ProductDetails({ product }: ProductDetailsProps) {
  const shouldReduceMotion = useReducedMotion();
  const { addItem, items } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [hasImageError, setHasImageError] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const hasDiscount =
    typeof product.discountPercentage === "number" &&
    product.discountPercentage > 0;
  const finalPrice = getDiscountedPrice(
    product.price,
    product.discountPercentage,
    product.discountedPrice
  );
  const savingsAmount =
    hasDiscount && product.price > finalPrice
      ? Math.round((product.price - finalPrice) * 100) / 100
      : 0;
  const hasStockLimit =
    typeof product.stockQuantity === "number" && product.stockQuantity > 0;
  const maxQuantity = hasStockLimit ? product.stockQuantity! : Infinity;
  const isLowStock =
    product.isAvailable &&
    hasStockLimit &&
    product.stockQuantity! <= 5;
  const existingCartItem = items.find((item) => item.productId === product.id);
  const lineTotal = finalPrice * quantity;

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handleDecrement = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setQuantity((prev) => (hasStockLimit ? Math.min(maxQuantity, prev + 1) : prev + 1));
  };

  const handleAddToCart = () => {
    if (!product.isAvailable) {
      setFeedback({
        type: "error",
        message: "This product is currently out of stock.",
      });
      return;
    }

    const result = addItem(product, quantity);
    if (!result.added) {
      setFeedback({
        type: "error",
        message: "Unable to add this product to your basket.",
      });
      return;
    }

    setFeedback({
      type: "success",
      message: existingCartItem
        ? `Updated ${product.name} in your basket (${quantity} added).`
        : `Added ${quantity} × ${product.name} to your basket.`,
    });
    setQuantity(1);
  };

  return (
    <div className="relative isolate min-h-full overflow-hidden bg-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 -z-10 size-[26rem] rounded-full bg-lime/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -left-24 -z-10 size-80 rounded-full bg-forest/5 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-card/90 px-3.5 py-2 text-sm font-semibold text-charcoal/85 shadow-[0_1px_2px_rgba(23,76,53,0.04)] transition-colors hover:border-forest/25 hover:bg-lime/20 hover:text-forest focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Shop
          </Link>

          <nav
            aria-label="Breadcrumb"
            className="hidden items-center gap-1.5 text-xs font-medium text-muted-foreground sm:flex"
          >
            <Link
              href="/shop"
              className="transition-colors hover:text-forest"
            >
              Shop
            </Link>
            <ChevronRight className="size-3.5 text-muted-foreground/60" aria-hidden="true" />
            <span className="text-charcoal/80">{product.category}</span>
            <ChevronRight className="size-3.5 text-muted-foreground/60" aria-hidden="true" />
            <span className="max-w-[14rem] truncate font-semibold text-forest">
              {product.name}
            </span>
          </nav>
        </div>

        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.15 : 0.4, ease: "easeOut" }}
          className="mt-6 grid gap-7 lg:grid-cols-12 lg:items-start lg:gap-10 xl:gap-14"
        >
          {/* Left: Product image & quality highlights */}
          <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-6">
            <div className="group relative overflow-hidden rounded-[2rem] border border-forest/10 bg-card p-2.5 shadow-[0_2px_4px_rgba(23,76,53,0.04),0_24px_60px_-36px_rgba(23,76,53,0.35)] sm:p-3.5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-lime/20 via-cream to-card">
                {isValidImageSrc(product.image) && !hasImageError ? (
                  <Image
                    src={product.image}
                    alt={product.imageAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-[1.04]"
                    onError={() => setHasImageError(true)}
                  />
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
                    <PackageOpen className="size-12 text-forest/40" aria-hidden="true" />
                    <span className="text-xs font-medium text-muted-foreground">
                      Product image unavailable
                    </span>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/15 via-transparent to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[1.5rem] ring-1 ring-forest/8 ring-inset"
                />

                {hasDiscount && (
                  <span className="absolute top-3.5 left-3.5 rounded-full bg-lime px-3 py-1.5 text-xs font-bold tracking-wide text-charcoal shadow-sm ring-1 ring-charcoal/5 sm:top-4 sm:left-4 sm:px-3.5 sm:text-sm">
                    -{product.discountPercentage}% OFF
                  </span>
                )}

                <span
                  className={cn(
                    "absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ring-1 backdrop-blur-sm sm:top-4 sm:right-4 sm:px-3.5 sm:text-sm",
                    product.isAvailable
                      ? "bg-cream/95 text-forest ring-forest/10"
                      : "bg-charcoal/85 text-cream ring-white/10"
                  )}
                >
                  {product.isAvailable ? (
                    <CheckCircle2 className="size-4 text-forest" aria-hidden="true" />
                  ) : (
                    <XCircle className="size-4 text-cream/80" aria-hidden="true" />
                  )}
                  {product.isAvailable ? "In Stock" : "Out of Stock"}
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-forest/10 bg-card/80 px-2.5 py-3 text-center shadow-[0_1px_2px_rgba(23,76,53,0.03)]">
                <div className="flex size-8 items-center justify-center rounded-xl bg-lime/25 text-forest">
                  <Sprout className="size-4" aria-hidden="true" />
                </div>
                <span className="text-[11px] font-semibold leading-tight text-charcoal sm:text-xs">
                  Freshly Sourced
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-forest/10 bg-card/80 px-2.5 py-3 text-center shadow-[0_1px_2px_rgba(23,76,53,0.03)]">
                <div className="flex size-8 items-center justify-center rounded-xl bg-lime/25 text-forest">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                </div>
                <span className="text-[11px] font-semibold leading-tight text-charcoal sm:text-xs">
                  Quality Checked
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-forest/10 bg-card/80 px-2.5 py-3 text-center shadow-[0_1px_2px_rgba(23,76,53,0.03)]">
                <div className="flex size-8 items-center justify-center rounded-xl bg-lime/25 text-forest">
                  <Truck className="size-4" aria-hidden="true" />
                </div>
                <span className="text-[11px] font-semibold leading-tight text-charcoal sm:text-xs">
                  Fast Delivery
                </span>
              </div>
            </div>
          </div>

          {/* Right: Product information & Add to Cart */}
          <div className="flex min-w-0 flex-col lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-forest uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] sm:text-xs">
                <Tag className="size-3.5 text-forest" aria-hidden="true" />
                {product.category}
              </span>
              <span className="inline-flex items-center rounded-full border border-forest/10 bg-card px-3 py-1.5 text-xs font-semibold text-charcoal/85 shadow-[0_1px_2px_rgba(23,76,53,0.03)]">
                Unit: {product.unit}
              </span>
            </div>

            <h1 className="mt-4 text-3xl leading-[1.08] font-bold tracking-[-0.03em] text-charcoal sm:text-4xl lg:text-[2.65rem]">
              {product.name}
            </h1>

            {/* Pricing */}
            <div className="mt-5 rounded-[1.5rem] border border-forest/10 bg-gradient-to-br from-lime/20 via-card to-card p-4 shadow-[0_1px_2px_rgba(23,76,53,0.04),0_14px_34px_-28px_rgba(23,76,53,0.32)] sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5">
                  <span className="text-3xl font-bold tracking-tight text-forest tabular-nums sm:text-4xl">
                    {formatPrice(finalPrice)}
                  </span>
                  <span className="text-sm font-medium text-muted-foreground">
                    / {product.unit}
                  </span>
                  {hasDiscount && (
                    <span className="text-base text-muted-foreground line-through tabular-nums sm:text-lg">
                      {formatPrice(product.price)}
                    </span>
                  )}
                </div>

                {hasDiscount && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-forest/15 bg-lime/45 px-2.5 py-1 text-xs font-bold text-forest">
                      Save {product.discountPercentage}%
                    </span>
                    {savingsAmount > 0 && (
                      <span className="text-xs font-semibold text-forest/85 tabular-nums">
                        ({formatPrice(savingsAmount)} off)
                      </span>
                    )}
                  </div>
                )}
              </div>

              {product.isAvailable && quantity > 1 && (
                <div className="mt-3 flex items-center justify-between border-t border-forest/10 pt-3 text-sm">
                  <span className="font-medium text-muted-foreground">
                    Subtotal ({quantity} × {formatPrice(finalPrice)})
                  </span>
                  <span className="font-bold text-forest tabular-nums">
                    {formatPrice(lineTotal)}
                  </span>
                </div>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <div className="mt-5">
                <h2 className="text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
                  About this product
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-charcoal/80 sm:text-base sm:leading-7">
                  {product.description}
                </p>
              </div>
            )}

            {/* Availability & Store Info */}
            <div className="mt-6 grid gap-4 rounded-[1.5rem] border border-forest/10 bg-card p-4 shadow-[0_1px_2px_rgba(23,76,53,0.04),0_14px_34px_-28px_rgba(23,76,53,0.32)] sm:grid-cols-2 sm:gap-5 sm:p-5">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest/8 text-forest ring-1 ring-forest/5">
                  <Store className="size-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold tracking-[0.1em] text-muted-foreground uppercase">
                    Sold By
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-charcoal">
                    {product.store?.name ?? "GreenBasket Partner Store"}
                  </p>
                  {product.store?.location && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{product.store.location}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-forest/10 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl ring-1",
                    product.isAvailable
                      ? "bg-lime/30 text-forest ring-forest/5"
                      : "bg-muted text-muted-foreground ring-border/60"
                  )}
                >
                  {product.isAvailable ? (
                    <CheckCircle2 className="size-5" aria-hidden="true" />
                  ) : (
                    <XCircle className="size-5" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold tracking-[0.1em] text-muted-foreground uppercase">
                    Stock Status
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-sm font-semibold",
                      product.isAvailable ? "text-forest" : "text-destructive"
                    )}
                  >
                    {!product.isAvailable
                      ? "Currently Out of Stock"
                      : isLowStock
                        ? `Low Stock — Only ${product.stockQuantity} left`
                        : "In Stock & Ready for Delivery"}
                  </p>
                  {product.isAvailable && hasStockLimit && !isLowStock && (
                    <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                      {product.stockQuantity} {product.stockQuantity === 1 ? "unit" : "units"} available
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="mt-6 rounded-[1.5rem] border border-forest/10 bg-card p-4 shadow-[0_1px_2px_rgba(23,76,53,0.04),0_14px_34px_-28px_rgba(23,76,53,0.28)] sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold tracking-[0.1em] text-muted-foreground uppercase">
                  Select Quantity
                </span>
                {existingCartItem && (
                  <Link
                    href="/dashboard/customer/cart"
                    className="inline-flex items-center gap-1.5 rounded-full bg-lime/25 px-3 py-1 text-xs font-semibold text-forest transition-colors hover:bg-lime/40"
                  >
                    In basket: {existingCartItem.quantity}
                  </Link>
                )}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div
                  className="inline-flex h-12 w-full items-center justify-between rounded-full border border-forest/15 bg-cream/70 px-1.5 shadow-[0_1px_2px_rgba(23,76,53,0.04)] sm:w-auto sm:min-w-[8.5rem]"
                  aria-label="Quantity selector"
                >
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={!product.isAvailable || quantity <= 1}
                    onClick={handleDecrement}
                    aria-label="Decrease quantity"
                    className="size-9 rounded-full text-charcoal hover:bg-lime/30 hover:text-forest disabled:opacity-40"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </Button>
                  <span
                    aria-live="polite"
                    className="w-11 text-center text-base font-bold text-charcoal tabular-nums"
                  >
                    {quantity}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={
                      !product.isAvailable ||
                      (hasStockLimit && quantity >= maxQuantity)
                    }
                    onClick={handleIncrement}
                    aria-label="Increase quantity"
                    className="size-9 rounded-full text-charcoal hover:bg-lime/30 hover:text-forest disabled:opacity-40"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </Button>
                </div>

                <motion.div
                  className="flex-1"
                  whileHover={
                    shouldReduceMotion || !product.isAvailable
                      ? undefined
                      : { scale: 1.01 }
                  }
                  whileTap={
                    shouldReduceMotion || !product.isAvailable
                      ? undefined
                      : { scale: 0.98 }
                  }
                >
                  <Button
                    type="button"
                    size="lg"
                    disabled={!product.isAvailable}
                    onClick={handleAddToCart}
                    className="h-12 w-full gap-2.5 rounded-full bg-forest px-6 text-base font-semibold text-cream shadow-[0_10px_24px_-12px_rgba(23,76,53,0.65)] transition-colors hover:bg-forest/95 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <ShoppingCart className="size-5" aria-hidden="true" />
                    {product.isAvailable ? (
                      <span>
                        Add to Cart{" "}
                        <span className="opacity-85 tabular-nums">
                          • {formatPrice(lineTotal)}
                        </span>
                      </span>
                    ) : (
                      "Out of Stock"
                    )}
                  </Button>
                </motion.div>
              </div>
            </div>

            {/* Success / Error Feedback */}
            <AnimatePresence mode="wait">
              {feedback && (
                <motion.div
                  key={feedback.message}
                  role="status"
                  aria-live="polite"
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
                  }
                  transition={{ duration: shouldReduceMotion ? 0.12 : 0.22 }}
                  className={cn(
                    "mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[1.25rem] border px-4 py-3 text-sm font-medium shadow-[0_1px_2px_rgba(23,76,53,0.04)]",
                    feedback.type === "success"
                      ? "border-forest/20 bg-lime/25 text-forest"
                      : "border-destructive/25 bg-destructive/10 text-destructive"
                  )}
                >
                  <span className="flex items-center gap-2">
                    {feedback.type === "success" ? (
                      <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="size-4 shrink-0" aria-hidden="true" />
                    )}
                    {feedback.message}
                  </span>
                  {feedback.type === "success" && (
                    <Link
                      href="/dashboard/customer/cart"
                      className="rounded-full bg-forest/10 px-3 py-1 text-xs font-bold text-forest underline-offset-4 transition-colors hover:bg-forest hover:text-cream hover:no-underline"
                    >
                      View Cart
                    </Link>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
