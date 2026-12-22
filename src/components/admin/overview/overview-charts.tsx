import {
  AlertCircle,
  BarChart3,
  Layers,
  PackageOpen,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  buildDailyRevenueSeries,
  buildMarketplaceOverviewItems,
  buildOrderStatusBreakdown,
} from "@/lib/admin-overview-charts";
import { cn } from "@/lib/utils";
import type { AdminOverviewStats } from "@/services/admin/overview/overview";
import type { AdminTransaction } from "@/services/admin/transactions/transactions";

export type RevenueChartStatus = "loading" | "success" | "error";

export interface AdminOverviewChartsProps {
  stats: AdminOverviewStats;
  transactions: AdminTransaction[];
  transactionsTotalCount?: number;
  revenueStatus: RevenueChartStatus;
  revenueError?: string | null;
  onRetryRevenue?: () => void;
}

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatUsd(value: number): string {
  return usdFormatter.format(Number.isFinite(value) ? value : 0);
}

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

function ChartEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-lime/25 text-forest">
        <PackageOpen className="size-6" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-semibold text-charcoal">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function RevenueLoadingSkeleton() {
  return (
    <div
      aria-label="Loading revenue chart"
      aria-busy="true"
      className="pt-5"
    >
      <div className="grid h-48 grid-cols-7 items-end gap-2 sm:gap-3">
        {Array.from({ length: 7 }).map((_, index) => (
          <div
            key={index}
            className="flex h-full flex-col items-center justify-end gap-2"
          >
            <div className="h-3.5 w-10 animate-pulse rounded bg-muted" />
            <div className="flex h-32 w-full items-end justify-center rounded-xl bg-muted/45 p-1">
              <div
                style={{ height: `${30 + ((index * 17) % 55)}%` }}
                className="w-full max-w-9 animate-pulse rounded-lg bg-muted"
              />
            </div>
            <div className="h-3 w-10 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminOverviewCharts({
  stats,
  transactions,
  transactionsTotalCount,
  revenueStatus,
  revenueError,
  onRetryRevenue,
}: AdminOverviewChartsProps) {
  const statusBreakdown = buildOrderStatusBreakdown(stats);
  const marketplaceItems = buildMarketplaceOverviewItems(stats);
  const maxMarketplaceCount = Math.max(
    ...marketplaceItems.map((item) => item.count),
    0
  );
  const revenueSeries = buildDailyRevenueSeries(transactions);
  const hasTruncatedTransactions =
    typeof transactionsTotalCount === "number" &&
    transactionsTotalCount > transactions.length;

  return (
    <section
      aria-label="Admin analytics charts"
      className="mt-6 grid gap-6 lg:grid-cols-2"
    >
      {/* Orders & Marketplace Overview */}
      <article className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <Layers className="size-3.5" aria-hidden="true" />
              Orders &amp; Catalog
            </p>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-charcoal">
              Orders Overview
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Platform-wide marketplace scale across users, stores, products, and orders.
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-forest tabular-nums">
              {stats.totalOrders}
            </p>
            <p className="text-xs text-muted-foreground">Total orders</p>
          </div>
        </div>

        {maxMarketplaceCount <= 0 ? (
          <ChartEmptyState
            title="No marketplace activity yet"
            description="Customers, stores, products, and orders will appear here once created."
          />
        ) : (
          <div className="pt-5">
            <div
              role="img"
              aria-label={`Marketplace overview: ${marketplaceItems
                .map((item) => `${item.label} ${item.count}`)
                .join(", ")}`}
              className="grid h-48 grid-cols-5 items-end gap-2 sm:gap-3"
            >
              {marketplaceItems.map((item) => {
                const heightPercent =
                  item.count > 0
                    ? Math.max((item.count / maxMarketplaceCount) * 100, 8)
                    : 0;

                return (
                  <div
                    key={item.key}
                    className="flex h-full flex-col items-center justify-end gap-2"
                  >
                    <span className="text-xs font-semibold text-charcoal tabular-nums">
                      {item.count}
                    </span>
                    <div className="flex h-32 w-full items-end justify-center rounded-xl bg-muted/45 p-1">
                      {heightPercent > 0 ? (
                        <div
                          title={`${item.label}: ${item.count}`}
                          style={{ height: `${heightPercent}%` }}
                          className={cn(
                            "w-full max-w-10 rounded-lg transition-all",
                            item.key === "orders"
                              ? "bg-forest hover:bg-forest/85"
                              : "bg-lime hover:bg-lime/85"
                          )}
                        />
                      ) : (
                        <div className="h-1 w-full max-w-10 rounded-full bg-border/80" />
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </article>

      {/* Order Status Distribution */}
      <article className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <BarChart3 className="size-3.5" aria-hidden="true" />
              Status Breakdown
            </p>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-charcoal">
              Order Status Distribution
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Share of pending, delivered, and other marketplace orders.
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-charcoal tabular-nums">
              {statusBreakdown.totalOrders}
            </p>
            <p className="text-xs text-muted-foreground">Total orders</p>
          </div>
        </div>

        {statusBreakdown.totalOrders === 0 ? (
          <ChartEmptyState
            title="No order status data yet"
            description="Orders placed across stores will be grouped by status here."
          />
        ) : (
          <div className="space-y-4 pt-5">
            {statusBreakdown.items.map((entry) => (
              <div key={entry.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-charcoal">
                    {entry.label}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    <strong className="font-semibold text-charcoal">
                      {entry.count}
                    </strong>{" "}
                    ({entry.percentage}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-muted/70">
                  <div
                    style={{ width: `${entry.percentage}%` }}
                    className={cn(
                      "h-full rounded-full transition-all",
                      entry.barClassName
                    )}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </article>

      {/* Revenue Overview */}
      <article className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6 lg:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <TrendingUp className="size-3.5" aria-hidden="true" />
              7-Day Trend
            </p>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-charcoal">
              Revenue Overview
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Succeeded payment volume over the last 7 days (UTC).
              {hasTruncatedTransactions
                ? ` Based on the latest ${transactions.length} of ${transactionsTotalCount} transactions.`
                : ""}
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-forest tabular-nums">
              {formatUsd(stats.totalRevenue)}
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {revenueStatus === "success"
                ? `${formatUsd(revenueSeries.totalWindowRevenue)} in last 7d (${revenueSeries.totalWindowTransactions} ${revenueSeries.totalWindowTransactions === 1 ? "txn" : "txns"})`
                : "Total platform revenue"}
            </p>
          </div>
        </div>

        {revenueStatus === "loading" ? (
          <RevenueLoadingSkeleton />
        ) : revenueStatus === "error" ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center px-4 py-10 text-center"
          >
            <div className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertCircle className="size-6" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-semibold text-charcoal">
              Unable to load revenue trend
            </p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
              {revenueError ?? "Please try again."}
            </p>
            {onRetryRevenue ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onRetryRevenue}
                className="mt-4 gap-1.5 rounded-full"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Retry
              </Button>
            ) : null}
          </div>
        ) : revenueSeries.maxDailyRevenue <= 0 ? (
          <ChartEmptyState
            title="No revenue in the last 7 days"
            description="Succeeded payments will appear in this daily revenue trend chart."
          />
        ) : (
          <div className="pt-5">
            <div
              role="img"
              aria-label={`7-day revenue overview totaling ${formatUsd(revenueSeries.totalWindowRevenue)}`}
              className="grid h-48 grid-cols-7 items-end gap-2 sm:gap-3"
            >
              {revenueSeries.points.map((point) => {
                const heightPercent =
                  point.revenue > 0
                    ? Math.max(
                        (point.revenue / revenueSeries.maxDailyRevenue) * 100,
                        8
                      )
                    : 0;
                const label = formatShortUtcDate(point.date);

                return (
                  <div
                    key={point.date}
                    className="flex h-full flex-col items-center justify-end gap-2"
                  >
                    <span className="text-[11px] font-semibold text-charcoal tabular-nums">
                      {point.revenue > 0 ? formatUsd(point.revenue) : "—"}
                    </span>
                    <div className="flex h-32 w-full items-end justify-center rounded-xl bg-muted/45 p-1">
                      {heightPercent > 0 ? (
                        <div
                          title={`${label}: ${formatUsd(point.revenue)} (${point.transactions} ${point.transactions === 1 ? "transaction" : "transactions"})`}
                          style={{ height: `${heightPercent}%` }}
                          className="w-full max-w-10 rounded-lg bg-forest transition-all hover:bg-forest/85"
                        />
                      ) : (
                        <div className="h-1 w-full max-w-10 rounded-full bg-border/80" />
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </article>
    </section>
  );
}

export default AdminOverviewCharts;
