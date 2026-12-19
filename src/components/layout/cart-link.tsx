"use client"

import Link from "next/link"
import { ShoppingCart } from "lucide-react"
import { cn } from "@/lib/utils"

export interface CartLinkProps {
  /** Total product quantity in the cart. */
  count?: number
  className?: string
  onNavigate?: () => void
}

export function formatCartCount(count: number): string {
  const safeCount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0
  return safeCount > 99 ? "99+" : String(safeCount)
}

export function getSafeCartCount(count: number): number {
  return Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0
}

export function CartLink({ count = 0, className, onNavigate }: CartLinkProps) {
  const quantity = getSafeCartCount(count)
  const itemLabel = `${quantity} ${quantity === 1 ? "item" : "items"}`

  return (
    <Link
      href="/dashboard/customer/cart"
      aria-label={`Cart, ${itemLabel}`}
      onClick={onNavigate}
      className={cn(
        "group relative inline-flex size-10 items-center justify-center rounded-full text-charcoal transition-colors duration-200 hover:bg-forest/10 hover:text-forest focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <ShoppingCart className="size-5 transition-transform duration-200 group-hover:scale-105" aria-hidden="true" />
      {quantity > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-lime px-1 text-[11px] leading-none font-bold text-forest ring-2 ring-cream"
        >
          {formatCartCount(quantity)}
        </span>
      )}
    </Link>
  )
}
