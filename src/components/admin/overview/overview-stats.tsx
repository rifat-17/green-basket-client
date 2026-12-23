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
  description: string;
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
      description: "Registered marketplace buyers",
      icon: Users,
      iconClassName: "bg-lime/25 text-forest ring-1 ring-forest/15",
    },
    {
      label: "Total Store Managers",
      value: formatCount(stats.totalStoreManagers),
      description: "Store manager accounts",
      icon: UserCog,
      iconClassName: "bg-lime/30 text-forest ring-1 ring-forest/15",
    },
    {
      label: "Total Stores",
      value: formatCount(stats.totalStores),
      description: "Marketplace grocery stores",
      icon: Store,
      iconClassName: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    },
    {
      label: "Total Products",
      value: formatCount(stats.totalProducts),
      description: "Listed catalog items",
      icon: Package,
      iconClassName: "bg-lime/25 text-forest ring-1 ring-forest/15",
    },
    {
      label: "Total Orders",
      value: formatCount(stats.totalOrders),
      description: "All marketplace orders",
      icon: ShoppingBag,
      iconClassName: "bg-lime/25 text-forest ring-1 ring-forest/15",
    },
    {
      label: "Pending Orders",
      value: formatCount(stats.pendingOrders),
      description: "Awaiting fulfillment",
      icon: Clock,
      iconClassName: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    },
    {
      label: "Delivered Orders",
      value: formatCount(stats.deliveredOrders),
      description: "Completed deliveries",
      icon: CheckCircle2,
      iconClassName: "bg-forest text-lime ring-1 ring-forest/20",
    },
    {
      label: "Total Revenue",
      value: formatUsd(stats.totalRevenue),
      description: "Confirmed platform revenue",
      icon: DollarSign,
      iconClassName: "bg-lime/35 text-forest ring-1 ring-forest/15",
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

export default AdminOverviewStatsGrid;
