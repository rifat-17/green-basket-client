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
  description: string;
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
      description: "Catalog items in your store",
      icon: Package,
      iconClassName: "bg-lime/25 text-forest ring-1 ring-forest/15",
    },
    {
      label: "Available Products",
      value: formatCount(stats.availableProducts),
      description: "Ready for customers to order",
      icon: PackageCheck,
      iconClassName: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    },
    {
      label: "Low Stock Products",
      value: formatCount(stats.lowStockProducts),
      description: "Items running low on stock",
      icon: AlertCircle,
      iconClassName: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    },
    {
      label: "Out of Stock Products",
      value: formatCount(stats.outOfStockProducts),
      description: "Items needing restock",
      icon: XCircle,
      iconClassName: "bg-destructive/10 text-destructive ring-1 ring-destructive/20",
    },
    {
      label: "Total Orders",
      value: formatCount(stats.totalOrders),
      description: "All orders for your store",
      icon: ShoppingBag,
      iconClassName: "bg-lime/25 text-forest ring-1 ring-forest/15",
    },
    {
      label: "Pending Orders",
      value: formatCount(stats.pendingOrders),
      description: "Awaiting confirmation or prep",
      icon: Clock,
      iconClassName: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    },
    {
      label: "Completed Orders",
      value: formatCount(stats.completedOrders),
      description: "Successfully delivered orders",
      icon: CheckCircle2,
      iconClassName: "bg-forest text-lime ring-1 ring-forest/20",
    },
    {
      label: "Total Sales",
      value: formatPrice(
        Number.isFinite(stats.totalSales) ? stats.totalSales : 0
      ),
      description: "Confirmed store revenue",
      icon: DollarSign,
      iconClassName: "bg-lime/35 text-forest ring-1 ring-forest/15",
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
              className="group relative overflow-hidden rounded-[1.5rem] border border-border/80 bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/20 hover:shadow-md sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {card.label}
                  </p>
                  <p className="mt-2.5 text-3xl font-bold tracking-tight text-charcoal tabular-nums">
                    {card.value}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {card.description}
                  </p>
                </div>
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-2xl shadow-xs transition-transform duration-200 group-hover:scale-105",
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
