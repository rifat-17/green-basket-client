"use client";

import { Menu } from "lucide-react";
import { ProfileMenu, type NavbarUser } from "@/components/layout/profile-menu";
import { getDashboardTitle } from "@/lib/dashboard-navigation";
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
  const profileHref = `${getDashboardRoute(role)}/profile`;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border/80 bg-cream/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-expanded={isDrawerOpen}
          aria-controls="mobile-dashboard-drawer"
          aria-label="Open dashboard navigation"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-charcoal transition-colors duration-200 hover:bg-forest/10 hover:text-forest focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <h1 className="truncate text-lg font-bold tracking-tight text-charcoal sm:text-xl">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3">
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
