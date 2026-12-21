import {
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  Store,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminOverviewStats } from "@/services/admin/overview/overview";

export interface AdminOverviewStatsProps {
  stats: AdminOverviewStats;
}

interface StatCardConfig {
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
}

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatCount(value: number): string {
  return Number.isFinite(value) ? String(value) : "0";
}

function formatUsd(value: number): string {
  return usdFormatter.format(Number.isFinite(value) ? value : 0);
}

export function AdminOverviewStatsGrid({ stats }: AdminOverviewStatsProps) {
  const cards: StatCardConfig[] = [
    {
      label: "Total Customers",
      value: formatCount(stats.totalCustomers),
      icon: Users,
      iconClassName: "bg-lime/25 text-forest",
    },
    {
      label: "Total Store Managers",
      value: formatCount(stats.totalStoreManagers),
      icon: UserCog,
      iconClassName: "bg-lime/30 text-forest",
    },
    {
      label: "Total Stores",
      value: formatCount(stats.totalStores),
      icon: Store,
      iconClassName: "bg-lime/25 text-forest",
    },
    {
      label: "Total Products",
      value: formatCount(stats.totalProducts),
      icon: Package,
      iconClassName: "bg-accent text-forest",
    },
    {
      label: "Total Orders",
      value: formatCount(stats.totalOrders),
      icon: ShoppingBag,
      iconClassName: "bg-lime/25 text-forest",
    },
    {
      label: "Pending Orders",
      value: formatCount(stats.pendingOrders),
      icon: Clock,
      iconClassName: "bg-amber-100 text-amber-800",
    },
    {
      label: "Delivered Orders",
      value: formatCount(stats.deliveredOrders),
      icon: CheckCircle2,
      iconClassName: "bg-forest text-cream",
    },
    {
      label: "Total Revenue",
      value: formatUsd(stats.totalRevenue),
      icon: DollarSign,
      iconClassName: "bg-accent text-forest",
    },
  ];

  return (
    <section aria-label="Admin overview statistics">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.label}
              className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-charcoal tabular-nums">
                    {card.value}
                  </p>
                </div>
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                    card.iconClassName
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default AdminOverviewStatsGrid;
