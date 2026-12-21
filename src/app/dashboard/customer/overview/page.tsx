"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  Package,
  RefreshCw,
  ShoppingBag,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  computeCustomerOverviewStats,
  isPartiallyCancelledOrder,
  type CustomerOverviewStats,
} from "@/lib/customer-orders";
import { cn } from "@/lib/utils";
import { getCustomerOrders } from "@/services/orders";
import type { CustomerOrderListItem } from "@/types/order";
import { formatPrice } from "@/types/product";

const RECENT_ORDERS_LIMIT = 5;

const ORDER_STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-lime/25 text-forest",
  CONFIRMED: "bg-forest text-cream",
  CANCELLED: "bg-destructive/10 text-destructive",
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  PAID: "bg-lime/30 text-forest",
  UNPAID: "bg-amber-100 text-amber-800",
};

type OverviewStats = CustomerOverviewStats;

function getDisplayOrderNumber(orderId: string): string {
  return orderId.slice(-6).toUpperCase();
}

function formatOrderDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function OverviewLoadingSkeleton() {
  return (
    <div
      aria-label="Loading customer overview"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2.5">
                <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
                <div className="h-9 w-16 animate-pulse rounded-md bg-muted" />
              </div>
              <div className="size-11 animate-pulse rounded-2xl bg-muted" />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border border-border/80 bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
            <div className="h-6 w-40 animate-pulse rounded-md bg-muted" />
          </div>
          <div className="h-8 w-28 animate-pulse rounded-full bg-muted" />
        </div>
        <div className="divide-y divide-border/70">
          {Array.from({ length: RECENT_ORDERS_LIMIT }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex items-center gap-3">
                <div className="size-10 animate-pulse rounded-xl bg-muted" />
                <div className="space-y-2">
                  <div className="h-4 w-28 animate-pulse rounded-md bg-muted" />
                  <div className="h-3.5 w-40 animate-pulse rounded-md bg-muted" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-6 w-16 animate-pulse rounded-full bg-muted" />
                <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
                <div className="h-5 w-16 animate-pulse rounded-md bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OverviewErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-3xl border border-destructive/25 bg-card/70 px-6 py-16 text-center"
    >
      <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertCircle className="size-8" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-charcoal">
        Unable to load overview
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      <Button
        type="button"
        size="lg"
        onClick={onRetry}
        className="mt-6 h-11 gap-2 rounded-full bg-forest px-6 font-semibold text-cream shadow-sm hover:bg-forest/90"
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        Try Again
      </Button>
    </div>
  );
}

interface StatCardConfig {
  label: string;
  value: number;
  icon: LucideIcon;
  iconClassName: string;
}

function StatCards({ stats }: { stats: OverviewStats }) {
  const cards: StatCardConfig[] = [
    {
      label: "Total Orders",
      value: stats.total,
      icon: Package,
      iconClassName: "bg-lime/25 text-forest",
    },
    {
      label: "Pending Orders",
      value: stats.pending,
      icon: Clock,
      iconClassName: "bg-amber-100 text-amber-800",
    },
    {
      label: "Completed Orders",
      value: stats.completed,
      icon: CheckCircle2,
      iconClassName: "bg-forest text-cream",
    },
    {
      label: "Cancelled Orders",
      value: stats.cancelled,
      icon: XCircle,
      iconClassName: "bg-destructive/10 text-destructive",
    },
  ];

  return (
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
  );
}

function RecentOrdersEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-lime/25 text-forest">
        <ShoppingBag className="size-8" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-xl font-bold text-charcoal">No orders yet</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        You have not placed any orders. Explore the marketplace to fill your
        basket with fresh groceries.
      </p>
      <Link
        href="/shop"
        className={cn(
          buttonVariants({ size: "lg" }),
          "mt-6 h-11 gap-2 rounded-full bg-forest px-6 font-semibold text-cream shadow-sm hover:bg-forest/90"
        )}
      >
        <ShoppingBag className="size-4" aria-hidden="true" />
        Start Shopping
      </Link>
    </div>
  );
}

function RecentOrdersSection({
  orders,
  totalOrders,
}: {
  orders: CustomerOrderListItem[];
  totalOrders: number;
}) {
  return (
    <section
      aria-labelledby="recent-orders-heading"
      className="rounded-3xl border border-border/80 bg-card shadow-sm"
    >
      <div className="flex flex-col gap-3 border-b border-border/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <ShoppingBag className="size-3.5" aria-hidden="true" />
            Activity
          </p>
          <h2
            id="recent-orders-heading"
            className="mt-1 text-xl font-bold tracking-tight text-charcoal"
          >
            Recent Orders
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your 5 most recent orders and their current statuses.
          </p>
        </div>

        {totalOrders > 0 && (
          <Link
            href="/dashboard/customer/orders"
            className="inline-flex w-fit items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-forest transition-colors hover:text-forest/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            View all orders
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      {orders.length === 0 ? (
        <RecentOrdersEmptyState />
      ) : (
        <ul className="divide-y divide-border/70">
          {orders.map((order) => {
            const isPartialCancelled = isPartiallyCancelledOrder(order);
            const orderStatusStyle =
              ORDER_STATUS_STYLES[order.orderStatus] ??
              "bg-muted text-charcoal";
            const paymentStatusStyle =
              PAYMENT_STATUS_STYLES[order.paymentStatus] ??
              "bg-muted text-charcoal";
            const total = Number.isFinite(order.totalAmount)
              ? order.totalAmount
              : 0;

            return (
              <li
                key={order._id}
                className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime/25 text-forest">
                    <Package className="size-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-sm font-bold tracking-tight text-charcoal">
                      #{getDisplayOrderNumber(order._id)}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
                      <CalendarDays
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{formatOrderDate(order.createdAt)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
                      paymentStatusStyle
                    )}
                  >
                    {order.paymentStatus}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
                      orderStatusStyle
                    )}
                  >
                    {order.orderStatus}
                  </span>
                  {isPartialCancelled && (
                    <span className="inline-flex items-center rounded-full border border-amber-300/70 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
                      Partially Cancelled
                    </span>
                  )}
                  <p className="ml-auto min-w-20 text-right text-base font-bold text-forest tabular-nums sm:ml-2">
                    {formatPrice(total)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function CustomerOverviewPage() {
  const [orders, setOrders] = useState<CustomerOrderListItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrders() {
      setIsLoading(true);
      setError(null);

      try {
        const items = await getCustomerOrders(controller.signal);
        if (!controller.signal.aborted) {
          setOrders(items);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error && err.message
            ? err.message
            : "Unable to load orders. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadOrders();

    return () => controller.abort();
  }, [reloadToken]);

  const handleRetry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  const { stats, recentOrders } = useMemo(() => {
    return {
      stats: computeCustomerOverviewStats(orders),
      recentOrders: orders.slice(0, RECENT_ORDERS_LIMIT),
    };
  }, [orders]);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border/80 bg-card/70 p-5 shadow-xs sm:p-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-lime/25 px-3.5 py-1 text-xs font-semibold tracking-wide text-forest uppercase">
          <LayoutDashboard className="size-3.5 text-forest" aria-hidden="true" />
          Overview
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
          Dashboard Overview
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          A quick summary of your GreenBasket orders, their current statuses,
          and your most recent activity.
        </p>
      </section>

      {isLoading ? (
        <OverviewLoadingSkeleton />
      ) : error && orders.length === 0 ? (
        <OverviewErrorState message={error} onRetry={handleRetry} />
      ) : (
        <div className="space-y-6">
          <StatCards stats={stats} />
          <RecentOrdersSection
            orders={recentOrders}
            totalOrders={stats.total}
          />
        </div>
      )}
    </div>
  );
}
