"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Loader2, LogOut } from "lucide-react";
import {
  formatCartCount,
  getSafeCartCount,
} from "@/components/layout/cart-link";
import { useCart } from "@/context/cart-context";
import {
  getDashboardNavItems,
  getRoleLabel,
} from "@/lib/dashboard-navigation";
import { isRouteActive } from "@/lib/navigation";
import type { UserRole } from "@/lib/roles";
import { cn } from "@/lib/utils";

export interface DashboardSidebarContentProps {
  role: UserRole;
  isSigningOut: boolean;
  onSignOut: () => Promise<void>;
  onNavigate?: () => void;
}

export function DashboardSidebarContent({
  role,
  isSigningOut,
  onSignOut,
  onNavigate,
}: DashboardSidebarContentProps) {
  const pathname = usePathname();
  const navItems = getDashboardNavItems(role);
  const roleLabel = getRoleLabel(role);
  const { totalCount } = useCart();
  const safeCartCount = getSafeCartCount(totalCount);

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand & Role Header */}
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-forest text-lime shadow-sm shadow-forest/20 transition-transform duration-200 group-hover:scale-105">
            <Leaf className="size-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight text-forest">
            Green<span className="text-charcoal">Basket</span>
          </span>
        </Link>
      </div>

      {/* Role indicator */}
      <div className="px-4 pt-5 pb-2">
        <span className="inline-flex items-center rounded-full border border-forest/15 bg-lime/25 px-3 py-1 text-[11px] font-semibold tracking-wide text-forest uppercase">
          {roleLabel} Workspace
        </span>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Dashboard navigation"
        className="flex-1 space-y-1 px-3 py-2"
      >
        {navItems.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : isRouteActive(pathname, item.href);
          const Icon = item.icon;
          const showCartCount = item.showCartCount === true;
          const cartLabel =
            showCartCount && safeCartCount > 0
              ? `${item.label}, ${safeCartCount} ${
                  safeCartCount === 1 ? "item" : "items"
                }`
              : undefined;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              aria-label={cartLabel}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                active
                  ? "bg-forest text-cream shadow-xs"
                  : "text-charcoal/80 hover:bg-forest/8 hover:text-forest"
              )}
            >
              <Icon className="size-4.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
              {showCartCount && safeCartCount > 0 && (
                <span
                  aria-hidden="true"
                  className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-lime px-1 text-[11px] leading-none font-bold text-forest tabular-nums"
                >
                  {formatCartCount(safeCartCount)}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="border-t border-sidebar-border p-3">
        <button
          type="button"
          onClick={() => void onSignOut()}
          disabled={isSigningOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-destructive transition-colors duration-200 hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-60"
        >
          {isSigningOut ? (
            <Loader2 className="size-4.5 shrink-0 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="size-4.5 shrink-0" aria-hidden="true" />
          )}
          <span>{isSigningOut ? "Signing out..." : "Logout"}</span>
        </button>
      </div>
    </div>
  );
}

export interface DashboardSidebarProps {
  role: UserRole;
  isSigningOut: boolean;
  onSignOut: () => Promise<void>;
}

export function DashboardSidebar({
  role,
  isSigningOut,
  onSignOut,
}: DashboardSidebarProps) {
  return (
    <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-sidebar-border">
      <DashboardSidebarContent
        role={role}
        isSigningOut={isSigningOut}
        onSignOut={onSignOut}
      />
    </aside>
  );
}
