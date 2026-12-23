import { BarChart3, PackageOpen, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  StoreManagerDailySalesPoint,
  StoreManagerOrderStatusBreakdownItem,
} from "@/services/store-manager/overview/overview";
import { formatPrice } from "@/types/product";

export interface OverviewChartsProps {
  dailySales: StoreManagerDailySalesPoint[];
  orderStatusBreakdown: StoreManagerOrderStatusBreakdownItem[];
}

const STATUS_BAR_STYLES: Record<string, string> = {
  PENDING: "bg-amber-500",
  CONFIRMED: "bg-forest",
  PROCESSING: "bg-lime",
  READY_FOR_PICKUP: "bg-emerald-600",
  OUT_FOR_DELIVERY: "bg-teal-600",
  DELIVERED: "bg-forest/85",
  CANCELLED: "bg-destructive/80",
};

function formatShortUtcDate(dateKey: string): string {
  const parsed = new Date(`${dateKey}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return dateKey;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function formatStatusLabel(status: string): string {
  if (status === "READY_FOR_PICKUP") {
    return "Ready for Delivery";
  }

  return status
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function ChartEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-lime/25 text-forest ring-1 ring-forest/15">
        <PackageOpen className="size-6" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-semibold text-charcoal">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

export function OverviewCharts({
  dailySales,
  orderStatusBreakdown,
}: OverviewChartsProps) {
  const safeDailySales = Array.isArray(dailySales) ? dailySales : [];
  const safeStatusBreakdown = Array.isArray(orderStatusBreakdown)
    ? orderStatusBreakdown
    : [];

  const totalTrendSales = safeDailySales.reduce(
    (sum, item) => sum + (Number.isFinite(item.sales) ? item.sales : 0),
    0
  );
  const totalTrendOrders = safeDailySales.reduce(
    (sum, item) => sum + (Number.isFinite(item.orders) ? item.orders : 0),
    0
  );
  const maxDailySales = Math.max(
    ...safeDailySales.map((item) =>
      Number.isFinite(item.sales) ? item.sales : 0
    ),
    0
  );

  const totalStatusOrders = safeStatusBreakdown.reduce(
    (sum, item) => sum + (Number.isFinite(item.count) ? item.count : 0),
    0
  );

  return (
    <section
      aria-label="Store analytics charts"
      className="grid gap-6 lg:grid-cols-2"
    >
      <article className="flex flex-col overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 bg-gradient-to-r from-cream/90 via-card to-lime/10 px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-forest ring-1 ring-forest/15">
              <TrendingUp className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                7-Day Trend
              </p>
              <h3 className="mt-0.5 text-lg font-bold tracking-tight text-charcoal">
                Sales Trend
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Paid, non-cancelled store sales over the last 7 days (UTC).
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-forest/15 bg-card px-3.5 py-2 text-right shadow-2xs">
            <p className="text-base font-bold text-forest tabular-nums sm:text-lg">
              {formatPrice(totalTrendSales)}
            </p>
            <p className="text-[11px] font-medium text-muted-foreground tabular-nums">
              {totalTrendOrders} {totalTrendOrders === 1 ? "order" : "orders"}
            </p>
          </div>
        </div>

        <div className="flex-1 p-5 sm:p-6">
          {safeDailySales.length === 0 || maxDailySales <= 0 ? (
            <ChartEmptyState
              title="No sales in the last 7 days"
              description="Paid orders for your store will appear in this daily trend chart."
            />
          ) : (
            <div className="overflow-x-auto pb-1">
              <div
                role="img"
                aria-label={`7-day sales trend totaling ${formatPrice(totalTrendSales)}`}
                className="grid h-52 min-w-[420px] grid-cols-7 items-end gap-2 sm:gap-3"
              >
                {safeDailySales.map((point) => {
                  const salesValue = Number.isFinite(point.sales)
                    ? point.sales
                    : 0;
                  const heightPercent =
                    salesValue > 0
                      ? Math.max((salesValue / maxDailySales) * 100, 10)
                      : 0;
                  const label = formatShortUtcDate(point.date);

                  return (
                    <div
                      key={point.date}
                      className="flex h-full flex-col items-center justify-end gap-2"
                    >
                      <span className="text-[11px] font-semibold text-charcoal tabular-nums">
                        {salesValue > 0 ? formatPrice(salesValue) : "—"}
                      </span>
                      <div className="flex h-36 w-full items-end justify-center rounded-2xl bg-cream/85 p-1.5 ring-1 ring-border/50">
                        {heightPercent > 0 ? (
                          <div
                            title={`${label}: ${formatPrice(salesValue)} (${point.orders} orders)`}
                            style={{ height: `${heightPercent}%` }}
                            className="w-full max-w-9 rounded-xl bg-forest transition-all duration-200 hover:bg-forest/85"
                          />
                        ) : (
                          <div className="h-1 w-full max-w-9 rounded-full bg-border/80" />
                        )}
                      </div>
                      <span className="text-[11px] font-medium whitespace-nowrap text-muted-foreground">
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </article>

      <article className="flex flex-col overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 bg-gradient-to-r from-cream/90 via-card to-lime/10 px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-forest ring-1 ring-forest/15">
              <BarChart3 className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Status Breakdown
              </p>
              <h3 className="mt-0.5 text-lg font-bold tracking-tight text-charcoal">
                Order Statuses
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Distribution of all orders for your assigned store.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-border/80 bg-card px-3.5 py-2 text-right shadow-2xs">
            <p className="text-base font-bold text-charcoal tabular-nums sm:text-lg">
              {totalStatusOrders}
            </p>
            <p className="text-[11px] font-medium text-muted-foreground">
              Total orders
            </p>
          </div>
        </div>

        <div className="flex-1 p-5 sm:p-6">
          {safeStatusBreakdown.length === 0 || totalStatusOrders === 0 ? (
            <ChartEmptyState
              title="No order status data yet"
              description="Orders placed for your store will be grouped by status here."
            />
          ) : (
            <div className="space-y-3.5">
              {safeStatusBreakdown.map((entry) => {
                const count = Number.isFinite(entry.count) ? entry.count : 0;
                const percentage =
                  totalStatusOrders > 0
                    ? Math.round((count / totalStatusOrders) * 100)
                    : 0;
                const barColor =
                  STATUS_BAR_STYLES[entry.status] ?? "bg-forest";

                return (
                  <div key={entry.status} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-charcoal">
                        {formatStatusLabel(entry.status)}
                      </span>
                      <span className="text-muted-foreground tabular-nums">
                        <strong className="font-semibold text-charcoal">
                          {count}
                        </strong>{" "}
                        ({percentage}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream/90 ring-1 ring-border/50">
                      <div
                        style={{ width: `${percentage}%` }}
                        className={cn(
                          "h-full rounded-full transition-all duration-300",
                          barColor
                        )}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </article>
    </section>
  );
}

export default OverviewCharts;
