"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  LayoutDashboard,
  RefreshCw,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { OverviewCharts } from "@/components/store-manager/overview/overview-charts";
import { OverviewStats } from "@/components/store-manager/overview/overview-stats";
import { RecentOrders } from "@/components/store-manager/overview/recent-orders";
import {
  getStoreManagerOverview,
  type StoreManagerOverview,
} from "@/services/store-manager/overview/overview";

type FetchStatus = "loading" | "success" | "error";

function OverviewLoadingSkeleton() {
  return (
    <div
      aria-label="Loading store overview"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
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

      <div className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="h-72 animate-pulse rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6"
          />
        ))}
      </div>

      <div className="rounded-3xl border border-border/80 bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
            <div className="h-6 w-40 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-56 animate-pulse rounded-md bg-muted" />
          </div>
          <div className="h-8 w-28 animate-pulse rounded-full bg-muted" />
        </div>
        <div className="divide-y divide-border/70">
          {Array.from({ length: 5 }).map((_, index) => (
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
      <h3 className="mt-4 text-xl font-bold text-charcoal">
        Unable to load store overview
      </h3>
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

export default function StoreManagerOverviewPage() {
  const [overview, setOverview] = useState<StoreManagerOverview | null>(null);
  const [status, setStatus] = useState<FetchStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOverview() {
      setStatus("loading");
      setErrorMessage(null);

      try {
        const data = await getStoreManagerOverview({
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setOverview(data);
          setStatus("success");
        }
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof DOMException && error.name === "AbortError")
        ) {
          return;
        }

        setErrorMessage(
          error instanceof Error && error.message
            ? error.message
            : "Unable to load your store overview. Please try again."
        );
        setStatus("error");
      }
    }

    void loadOverview();

    return () => controller.abort();
  }, [reloadToken]);

  const handleRetry = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  const stats =
    overview?.stats ??
    (overview
      ? {
          totalProducts: overview.totalProducts,
          availableProducts: overview.availableProducts,
          lowStockProducts: overview.lowStockProducts,
          outOfStockProducts: overview.outOfStockProducts,
          totalOrders: overview.totalOrders,
          pendingOrders: overview.pendingOrders,
          completedOrders: overview.completedOrders,
          totalSales: overview.totalSales,
        }
      : null);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20">
          <LayoutDashboard className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-charcoal">
            Store Overview
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your store&apos;s products, orders, and sales at a glance.
          </p>
        </div>
      </div>

      {status === "loading" ? (
        <OverviewLoadingSkeleton />
      ) : status === "error" || !overview || !stats ? (
        <OverviewErrorState
          message={
            errorMessage ??
            "Unable to load your store overview. Please try again."
          }
          onRetry={handleRetry}
        />
      ) : (
        <div className="space-y-6">
          {overview.store?.name ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-card px-4 py-2 text-sm font-semibold text-forest shadow-xs">
              <Store className="size-4 shrink-0" aria-hidden="true" />
              <span>Assigned Store: {overview.store.name}</span>
            </div>
          ) : null}
          <OverviewStats stats={stats} />
          <OverviewCharts
            dailySales={overview.dailySales ?? []}
            orderStatusBreakdown={overview.orderStatusBreakdown ?? []}
          />
          <RecentOrders orders={overview.recentOrders} />
        </div>
      )}
    </div>
  );
}
