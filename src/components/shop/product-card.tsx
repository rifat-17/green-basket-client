"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  PackageOpen,
  ShoppingCart,
  Store,
  XCircle,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { cn } from "@/lib/utils";
import {
  formatPrice,
  getDiscountedPrice,
  isValidImageSrc,
  type Product,
} from "@/types/product";

export interface ProductCardProps {
  product: Product;
  index?: number;
  showAddToCart?: boolean;
  showStore?: boolean;
}

export function ProductCard({
  product,
  index = 0,
  showAddToCart = false,
  showStore = false,
}: ProductCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const { addItem } = useCart();
  const [hasImageError, setHasImageError] = useState(false);
  const hasDiscount =
    typeof product.discountPercentage === "number" &&
    product.discountPercentage > 0;
  const finalPrice = getDiscountedPrice(
    product.price,
    product.discountPercentage,
    product.discountedPrice
  );

  const handleAddToCart = () => {
    const result = addItem(product, 1);

    if (!result.added) {
      toast.error(
        result.reason === "out_of_stock"
          ? "This product is currently out of stock."
          : "Unable to add this product to your basket."
      );
      return;
    }

    toast.success(`Added ${product.name} to your basket.`);
  };

  return (
    <motion.article
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? 0.15 : 0.35,
        delay: shouldReduceMotion ? 0 : Math.min(index * 0.04, 0.24),
        ease: "easeOut",
      }}
      whileHover={shouldReduceMotion ? undefined : { y: -4 }}
      className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-border/70 bg-card shadow-[0_1px_2px_rgba(23,76,53,0.04),0_12px_30px_-24px_rgba(23,76,53,0.28)] transition-[border-color,box-shadow] duration-300 hover:border-forest/20 hover:shadow-[0_20px_42px_-24px_rgba(23,76,53,0.38)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {isValidImageSrc(product.image) && !hasImageError ? (
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            onError={() => setHasImageError(true)}
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <PackageOpen className="size-10" aria-hidden="true" />
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/15 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {hasDiscount && (
          <span className="absolute top-3 left-3 rounded-full bg-lime px-2.5 py-1 text-xs font-bold tracking-tight text-charcoal shadow-sm ring-1 ring-charcoal/5">
            -{product.discountPercentage}% OFF
          </span>
        )}

        <span
          className={cn(
            "absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ring-1 backdrop-blur-sm",
            product.isAvailable
              ? "bg-cream/95 text-forest ring-forest/10"
              : "bg-charcoal/85 text-cream ring-white/10"
          )}
        >
          {product.isAvailable ? (
            <CheckCircle2 className="size-3.5 text-forest" aria-hidden="true" />
          ) : (
            <XCircle className="size-3.5 text-cream/80" aria-hidden="true" />
          )}
          {product.isAvailable ? "In Stock" : "Out of Stock"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold tracking-[0.12em] text-forest uppercase">
            {product.category}
          </span>
          <span className="text-xs font-medium text-muted-foreground">
            {product.unit}
          </span>
        </div>

        <h2 className="mt-2 line-clamp-2 text-[1.05rem] leading-snug font-bold tracking-tight text-charcoal">
          {product.name}
        </h2>

        {showStore && product.store?.name && (
          <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Store className="size-3.5 shrink-0 text-forest" aria-hidden="true" />
            <span className="truncate">{product.store.name}</span>
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-[1.35rem] leading-none font-bold tracking-tight text-forest tabular-nums">
              {formatPrice(finalPrice)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground tabular-nums line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {showAddToCart ? (
            <div className="mt-4 flex items-center gap-2">
              <Button
                type="button"
                size="lg"
                onClick={handleAddToCart}
                disabled={!product.isAvailable}
                className="h-10 flex-1 rounded-full bg-forest px-4 font-semibold text-cream shadow-sm shadow-forest/15 transition-all duration-200 hover:bg-forest/95 hover:shadow-md hover:shadow-forest/20"
              >
                <ShoppingCart className="size-4" aria-hidden="true" />
                Add to Cart
              </Button>
              <Link
                href={`/shop/${product.id}`}
                aria-label={`View details for ${product.name}`}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-10 w-10 rounded-full border-border px-0 font-semibold text-charcoal hover:border-forest/30 hover:bg-forest/5 hover:text-forest"
                )}
              >
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <Link
              href={`/shop/${product.id}`}
              className={cn(
                buttonVariants({ size: "lg" }),
                "mt-4 h-10 w-full rounded-full bg-forest font-semibold text-cream hover:bg-forest/90"
              )}
            >
              View Details
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
