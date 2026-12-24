import type { LucideIcon } from "lucide-react";
import {
  CreditCard,
  Home,
  LayoutDashboard,
  Package,
  PackagePlus,
  ShoppingCart,
  Sparkles,
  Store,
  UserCog,
  UserRound,
  Users,
  Warehouse,
} from "lucide-react";
import { DASHBOARD_ROUTES, type UserRole } from "@/lib/roles";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
  showCartCount?: boolean;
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

  const items: DashboardNavItem[] = [
    {
      label: "Overview",
      href: dashboardHref,
      icon: LayoutDashboard,
      exact: true,
    },
  ];

  if (role === "CUSTOMER") {
    items.push(
      {
        label: "My Orders",
        href: "/dashboard/customer/orders",
        icon: Package,
      },
      {
        label: "My Cart",
        href: "/dashboard/customer/cart",
        icon: ShoppingCart,
        showCartCount: true,
      },
      {
        label: "AI Assistant",
        href: "/dashboard/customer/assistant",
        icon: Sparkles,
      },
      {
        label: "My Profile",
        href: "/dashboard/customer/profile",
        icon: UserRound,
      }
    );
  }

  if (role === "STORE_MANAGER") {
    items.push(
      {
        label: "My Store",
        href: "/dashboard/store-manager/my-store",
        icon: Warehouse,
      },
      {
        label: "Add Product",
        href: "/dashboard/store-manager/add-product",
        icon: PackagePlus,
      },
      {
        label: "Orders",
        href: "/dashboard/store-manager/orders",
        icon: Package,
      },
      {
        label: "My Profile",
        href: "/dashboard/store-manager/profile",
        icon: UserRound,
      }
    );
  }

  if (role === "ADMIN") {
    items.push(
      {
        label: "Users",
        href: "/dashboard/admin/users",
        icon: UserCog,
      },
      {
        label: "Store Managers",
        href: "/dashboard/admin/store-managers",
        icon: Users,
      },
      {
        label: "Manage Stores",
        href: "/dashboard/admin/stores",
        icon: Warehouse,
      },
      {
        label: "Transactions",
        href: "/dashboard/admin/transactions",
        icon: CreditCard,
      },
      {
        label: "My Profile",
        href: "/dashboard/admin/profile",
        icon: UserRound,
      }
    );
  }

  items.push(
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
    }
  );

  return items;
}
