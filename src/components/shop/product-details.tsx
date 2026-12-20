"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Minus,
  PackageOpen,
  Plus,
  ShoppingCart,
  Store,
  Tag,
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
  const existingCartItem = items.find((item) => item.productId === product.id);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handleDecrement = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setQuantity((prev) => prev + 1);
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
    <div className="min-h-full bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-charcoal/80 transition-colors hover:bg-forest/8 hover:text-forest focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Shop
        </Link>

        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.15 : 0.4, ease: "easeOut" }}
          className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12"
        >
          {/* Left: Product image */}
          <div className="min-w-0 lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border/80 bg-card shadow-lg shadow-forest/8">
              {isValidImageSrc(product.image) ? (
                <Image
                  src={product.image}
                  alt={product.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-muted text-muted-foreground">
                  <PackageOpen className="size-12" aria-hidden="true" />
                </div>
              )}

              {hasDiscount && (
                <span className="absolute top-4 left-4 rounded-full bg-lime px-3.5 py-1.5 text-xs font-bold text-charcoal shadow-sm sm:text-sm">
                  -{product.discountPercentage}% OFF
                </span>
              )}

              <span
                className={cn(
                  "absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-sm backdrop-blur-sm sm:text-sm",
                  product.isAvailable
                    ? "bg-cream/95 text-forest"
                    : "bg-charcoal/85 text-cream"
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

          {/* Right: Product information & Add to Cart */}
          <div className="flex min-w-0 flex-col lg:col-span-6">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3 py-1 text-xs font-semibold tracking-wide text-forest uppercase">
              <Tag className="size-3.5 text-forest" aria-hidden="true" />
              {product.category}
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl lg:text-5xl">
              {product.name}
            </h1>

            <p className="mt-2 text-sm font-medium text-muted-foreground sm:text-base">
              Unit: <span className="text-charcoal">{product.unit}</span>
            </p>

            {/* Pricing */}
            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-forest sm:text-4xl">
                {formatPrice(finalPrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="rounded-full bg-lime/35 px-2.5 py-0.5 text-xs font-bold text-forest">
                    Save {product.discountPercentage}%
                  </span>
                </>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            )}

            {/* Availability & Store Info */}
            <div className="mt-6 grid gap-3 rounded-2xl border border-border/80 bg-card p-4 sm:grid-cols-2 sm:p-5">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-forest">
                  <Store className="size-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Sold By
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-charcoal">
                    {product.store?.name ?? "GreenBasket Partner Store"}
                  </p>
                  {product.store?.location && (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{product.store.location}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl",
                    product.isAvailable
                      ? "bg-lime/30 text-forest"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {product.isAvailable ? (
                    <CheckCircle2 className="size-5" aria-hidden="true" />
                  ) : (
                    <XCircle className="size-5" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Availability
                  </p>
                  <p
                    className={cn(
                      "mt-0.5 text-sm font-semibold",
                      product.isAvailable ? "text-forest" : "text-destructive"
                    )}
                  >
                    {product.isAvailable
                      ? "In Stock & Ready for Delivery"
                      : "Currently Out of Stock"}
                  </p>
                </div>
              </div>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div
                className="inline-flex h-12 w-fit items-center rounded-full border border-border bg-card px-1.5 shadow-xs"
                aria-label="Quantity selector"
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={!product.isAvailable || quantity <= 1}
                  onClick={handleDecrement}
                  aria-label="Decrease quantity"
                  className="size-9 rounded-full text-charcoal hover:bg-forest/10 hover:text-forest"
                >
                  <Minus className="size-4" aria-hidden="true" />
                </Button>
                <span className="w-10 text-center text-base font-semibold text-charcoal">
                  {quantity}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={!product.isAvailable}
                  onClick={handleIncrement}
                  aria-label="Increase quantity"
                  className="size-9 rounded-full text-charcoal hover:bg-forest/10 hover:text-forest"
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
                  className="h-12 w-full gap-2.5 rounded-full bg-forest px-8 text-base font-semibold text-cream shadow-md shadow-forest/20 hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ShoppingCart className="size-5" aria-hidden="true" />
                  {product.isAvailable ? "Add to Cart" : "Out of Stock"}
                </Button>
              </motion.div>
            </div>

            {existingCartItem && (
              <p className="mt-3 text-xs font-medium text-muted-foreground">
                Currently in your basket:{" "}
                <span className="font-semibold text-forest">
                  {existingCartItem.quantity}{" "}
                  {existingCartItem.quantity === 1 ? "item" : "items"}
                </span>
              </p>
            )}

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
                    "mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium",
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
                      className="font-semibold underline underline-offset-4 hover:text-charcoal"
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
