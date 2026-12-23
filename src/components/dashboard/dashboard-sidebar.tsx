"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Loader2, LogOut } from "lucide-react";
import {
  formatCartCount,
  getSafeCartCount,
} from "@/components/layout/cart-link";
import type { NavbarUser } from "@/components/layout/profile-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCart } from "@/context/cart-context";
import {
  getDashboardNavItems,
  getRoleLabel,
} from "@/lib/dashboard-navigation";
import { isRouteActive } from "@/lib/navigation";
import type { UserRole } from "@/lib/roles";
import { getInitials } from "@/lib/user";
import { cn } from "@/lib/utils";

export interface DashboardSidebarContentProps {
  role: UserRole;
  user?: NavbarUser;
  isSigningOut: boolean;
  onSignOut: () => Promise<void>;
  onNavigate?: () => void;
}

export function DashboardSidebarContent({
  role,
  user,
  isSigningOut,
  onSignOut,
  onNavigate,
}: DashboardSidebarContentProps) {
  const pathname = usePathname();
  const navItems = getDashboardNavItems(role);
  const roleLabel = getRoleLabel(role);
  const { totalCount } = useCart();
  const safeCartCount = getSafeCartCount(totalCount);

  const workspaceItems = navItems.filter(
    (item) => item.href !== "/shop" && item.href !== "/"
  );
  const marketplaceItems = navItems.filter(
    (item) => item.href === "/shop" || item.href === "/"
  );
  const displayName = user?.name?.trim() || "Account";

  const renderNavLink = (item: (typeof navItems)[number]) => {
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
          "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          active
            ? "bg-forest font-semibold text-cream shadow-[0_8px_20px_-10px_rgba(23,76,53,0.65)]"
            : "text-charcoal/80 hover:bg-forest/8 hover:text-forest"
        )}
      >
        <Icon
          className={cn(
            "size-4.5 shrink-0 transition-colors duration-200",
            active
              ? "text-lime"
              : "text-charcoal/60 group-hover:text-forest"
          )}
          aria-hidden="true"
        />
        <span className="truncate">{item.label}</span>
        {showCartCount && safeCartCount > 0 && (
          <span
            aria-hidden="true"
            className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-lime px-1.5 text-[11px] leading-none font-bold text-forest tabular-nums ring-1 ring-forest/10"
          >
            {formatCartCount(safeCartCount)}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand & Role Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-forest/10 px-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-forest text-lime shadow-sm shadow-forest/20 transition-transform duration-200 group-hover:scale-105">
            <Leaf className="size-5" strokeWidth={2.25} aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight text-forest">
            Green<span className="text-charcoal">Basket</span>
          </span>
        </Link>
      </div>

      {/* Role indicator */}
      <div className="px-4 pt-5 pb-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-forest uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-forest"
          />
          {roleLabel} Workspace
        </span>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Dashboard navigation"
        className="flex-1 overflow-y-auto px-3 py-2"
      >
        <div className="space-y-1">{workspaceItems.map(renderNavLink)}</div>

        {marketplaceItems.length > 0 && (
          <div className="mt-5 border-t border-forest/10 pt-4">
            <p className="mb-2 px-3.5 text-[10px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
              Marketplace
            </p>
            <div className="space-y-1">
              {marketplaceItems.map(renderNavLink)}
            </div>
          </div>
        )}
      </nav>

      {/* Profile & Logout Footer */}
      <div className="shrink-0 space-y-2 border-t border-forest/10 p-3">
        {user && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-forest/10 bg-card/85 px-3 py-2.5 shadow-[0_1px_2px_rgba(23,76,53,0.03)]">
            <Avatar className="size-8 shrink-0 ring-1 ring-forest/10">
              <AvatarImage src={user.image ?? undefined} alt={displayName} />
              <AvatarFallback className="bg-lime/30 text-xs font-bold text-forest">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-charcoal">
                {displayName}
              </p>
              {user.email && (
                <p className="truncate text-[11px] text-muted-foreground">
                  {user.email}
                </p>
              )}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => void onSignOut()}
          disabled={isSigningOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-destructive transition-colors duration-200 hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-60"
        >
          {isSigningOut ? (
            <Loader2
              className="size-4.5 shrink-0 animate-spin"
              aria-hidden="true"
            />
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
  user?: NavbarUser;
  isSigningOut: boolean;
  onSignOut: () => Promise<void>;
}

export function DashboardSidebar({
  role,
  user,
  isSigningOut,
  onSignOut,
}: DashboardSidebarProps) {
  return (
    <aside className="hidden lg:flex lg:w-[17rem] lg:shrink-0 lg:flex-col lg:border-r lg:border-forest/10">
      <DashboardSidebarContent
        role={role}
        user={user}
        isSigningOut={isSigningOut}
        onSignOut={onSignOut}
      />
    </aside>
  );
}
