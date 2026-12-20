"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, PackageOpen, XCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { buttonVariants } from "@/components/ui/button";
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
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const hasDiscount =
    typeof product.discountPercentage === "number" &&
    product.discountPercentage > 0;
  const finalPrice = getDiscountedPrice(
    product.price,
    product.discountPercentage,
    product.discountedPrice
  );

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
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-shadow duration-200 hover:shadow-md hover:shadow-forest/10"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {isValidImageSrc(product.image) ? (
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <PackageOpen className="size-10" aria-hidden="true" />
          </div>
        )}

        {hasDiscount && (
          <span className="absolute top-3 left-3 rounded-full bg-lime px-2.5 py-1 text-xs font-bold text-charcoal shadow-xs">
            -{product.discountPercentage}% OFF
          </span>
        )}

        <span
          className={cn(
            "absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shadow-xs backdrop-blur-sm",
            product.isAvailable
              ? "bg-cream/95 text-forest"
              : "bg-charcoal/85 text-cream"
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
          <span className="text-xs font-semibold tracking-wide text-forest uppercase">
            {product.category}
          </span>
          <span className="text-xs font-medium text-muted-foreground">
            {product.unit}
          </span>
        </div>

        <h2 className="mt-2 line-clamp-2 text-lg font-bold tracking-tight text-charcoal">
          {product.name}
        </h2>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-forest">
              {formatPrice(finalPrice)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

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
        </div>
      </div>
    </motion.article>
  );
}
