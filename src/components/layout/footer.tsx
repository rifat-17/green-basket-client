"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Leaf } from "lucide-react";
import { isDashboardRoute } from "@/lib/navigation";

const FOOTER_LINK_GROUPS = [
  {
    title: "Marketplace",
    ariaLabel: "Marketplace navigation",
    links: [
      { label: "Home", href: "/" },
      { label: "Shop Groceries", href: "/shop" },
    ],
  },
  {
    title: "Shopping",
    ariaLabel: "Shopping navigation",
    links: [
      { label: "Shopping Cart", href: "/dashboard/customer/cart" },
      { label: "Checkout", href: "/dashboard/customer/checkout" },
      { label: "My Orders", href: "/dashboard/customer/orders" },
    ],
  },
] as const;

export function Footer() {
  const pathname = usePathname();

  if (isDashboardRoute(pathname)) {
    return null;
  }

  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-forest/15 bg-forest text-cream">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand & description */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              aria-label="GreenBasket home"
              className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-lime/50"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-lime text-forest shadow-sm transition-transform duration-200 group-hover:scale-105">
                <Leaf className="size-5" strokeWidth={2.25} aria-hidden="true" />
              </span>
              <span className="text-xl font-bold tracking-tight text-cream">
                Green<span className="text-lime">Basket</span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/80">
              A smart grocery marketplace connecting shoppers with local stores
              for fresh produce, pantry essentials, and convenient doorstep
              delivery.
            </p>

            <div className="mt-6">
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 rounded-full bg-lime px-5 py-2.5 text-sm font-semibold text-charcoal shadow-xs transition-colors duration-200 hover:bg-lime/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-lime/50"
              >
                Browse Fresh Groceries
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Navigation groups */}
          <div className="grid grid-cols-2 gap-8 lg:col-span-7">
            {FOOTER_LINK_GROUPS.map((group) => (
              <nav key={group.title} aria-label={group.ariaLabel}>
                <h2 className="text-xs font-semibold tracking-wider text-lime uppercase">
                  {group.title}
                </h2>
                <ul className="mt-4 space-y-3">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex text-sm text-cream/80 transition-colors duration-200 hover:text-lime focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime/50"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-cream/15 pt-6 text-xs text-cream/70 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {currentYear} GreenBasket. All rights reserved.</p>
          <p className="text-cream/65">
            Fresh groceries from local neighborhood stores.
          </p>
        </div>
      </div>
    </footer>
  );
}
