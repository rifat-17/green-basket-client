import {
  AlertCircle,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  PackageCheck,
  ShoppingBag,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { StoreManagerOverviewStats } from "@/services/store-manager/overview/overview";
import { formatPrice } from "@/types/product";

export interface OverviewStatsProps {
  stats: StoreManagerOverviewStats;
}

interface StatCardConfig {
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
}

function formatCount(value: number): string {
  return Number.isFinite(value) ? String(value) : "0";
}

export function OverviewStats({ stats }: OverviewStatsProps) {
  const cards: StatCardConfig[] = [
    {
      label: "Total Products",
      value: formatCount(stats.totalProducts),
      icon: Package,
      iconClassName: "bg-lime/25 text-forest",
    },
    {
      label: "Available Products",
      value: formatCount(stats.availableProducts),
      icon: PackageCheck,
      iconClassName: "bg-lime/30 text-forest",
    },
    {
      label: "Low Stock Products",
      value: formatCount(stats.lowStockProducts),
      icon: AlertCircle,
      iconClassName: "bg-amber-100 text-amber-800",
    },
    {
      label: "Out of Stock Products",
      value: formatCount(stats.outOfStockProducts),
      icon: XCircle,
      iconClassName: "bg-destructive/10 text-destructive",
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
      label: "Completed Orders",
      value: formatCount(stats.completedOrders),
      icon: CheckCircle2,
      iconClassName: "bg-forest text-cream",
    },
    {
      label: "Total Sales",
      value: formatPrice(
        Number.isFinite(stats.totalSales) ? stats.totalSales : 0
      ),
      icon: DollarSign,
      iconClassName: "bg-accent text-forest",
    },
  ];

  return (
    <section aria-label="Store overview statistics">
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

export default OverviewStats;
