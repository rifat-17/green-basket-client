"use client";

import Link from "next/link";
import { Menu, Store } from "lucide-react";
import { ProfileMenu, type NavbarUser } from "@/components/layout/profile-menu";
import {
  getDashboardTitle,
  getRoleLabel,
} from "@/lib/dashboard-navigation";
import { getDashboardRoute, type UserRole } from "@/lib/roles";

export interface DashboardTopbarProps {
  role: UserRole;
  user: NavbarUser;
  isSigningOut: boolean;
  isDrawerOpen: boolean;
  onOpenDrawer: () => void;
  onSignOut: () => Promise<void>;
}

export function DashboardTopbar({
  role,
  user,
  isSigningOut,
  isDrawerOpen,
  onOpenDrawer,
  onSignOut,
}: DashboardTopbarProps) {
  const title = getDashboardTitle(role);
  const roleLabel = getRoleLabel(role);
  const profileHref = `${getDashboardRoute(role)}/profile`;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-forest/10 bg-cream/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-expanded={isDrawerOpen}
          aria-controls="mobile-dashboard-drawer"
          aria-label="Open dashboard navigation"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-forest/10 bg-card/85 text-charcoal shadow-[0_1px_2px_rgba(23,76,53,0.04)] transition-colors duration-200 hover:border-forest/25 hover:bg-lime/20 hover:text-forest focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <div className="flex min-w-0 items-center gap-2.5">
          <h1 className="truncate text-lg font-bold tracking-[-0.02em] text-charcoal sm:text-xl">
            {title}
          </h1>
          <span className="hidden shrink-0 items-center rounded-full border border-forest/15 bg-lime/25 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.12em] text-forest uppercase sm:inline-flex">
            {roleLabel}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <Link
          href="/shop"
          className="hidden h-9 items-center gap-1.5 rounded-full border border-forest/15 bg-card/85 px-3.5 text-xs font-semibold text-forest shadow-[0_1px_2px_rgba(23,76,53,0.03)] transition-colors duration-200 hover:border-forest/30 hover:bg-lime/20 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:inline-flex"
        >
          <Store className="size-3.5" aria-hidden="true" />
          Browse Shop
        </Link>

        <ProfileMenu
          user={user}
          profileHref={profileHref}
          isSigningOut={isSigningOut}
          onSignOut={onSignOut}
        />
      </div>
    </header>
  );
}
