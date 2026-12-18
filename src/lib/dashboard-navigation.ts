import type { LucideIcon } from "lucide-react";
import { Home, LayoutDashboard, Store } from "lucide-react";
import { DASHBOARD_ROUTES, type UserRole } from "@/lib/roles";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Admin",
  STORE_MANAGER: "Store Manager",
  CUSTOMER: "Customer",
};

const ROLE_TITLES: Record<UserRole, string> = {
  ADMIN: "Admin Dashboard",
  STORE_MANAGER: "Store Manager Dashboard",
  CUSTOMER: "Customer Dashboard",
};

export function getRoleLabel(role: UserRole): string {
  return ROLE_LABELS[role];
}

export function getDashboardTitle(role: UserRole): string {
  return ROLE_TITLES[role];
}

export function getDashboardNavItems(role: UserRole): DashboardNavItem[] {
  const dashboardHref = DASHBOARD_ROUTES[role];

  return [
    {
      label: "Overview",
      href: dashboardHref,
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: "Shop",
      href: "/shop",
      icon: Store,
    },
    {
      label: "Home",
      href: "/",
      icon: Home,
      exact: true,
    },
  ];
}
