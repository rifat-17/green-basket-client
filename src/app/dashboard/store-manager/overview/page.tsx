"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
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
            className="rounded-[1.5rem] border border-border/80 bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2.5">
                <div className="h-3.5 w-24 animate-pulse rounded-md bg-muted" />
                <div className="h-9 w-16 animate-pulse rounded-md bg-muted" />
                <div className="h-3 w-32 animate-pulse rounded-md bg-muted" />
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
            className="h-80 animate-pulse rounded-[2rem] border border-border/80 bg-card p-5 shadow-sm sm:p-6"
          />
        ))}
      </div>

      <div className="overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border/70 bg-cream/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="space-y-2">
            <div className="h-3.5 w-24 animate-pulse rounded-md bg-muted" />
            <div className="h-6 w-40 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-56 animate-pulse rounded-md bg-muted" />
          </div>
          <div className="h-9 w-36 animate-pulse rounded-full bg-muted" />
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
      className="flex flex-col items-center justify-center rounded-[2rem] border border-destructive/25 bg-card/90 px-6 py-16 text-center shadow-sm"
    >
      <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/20">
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
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] border border-border/80 bg-card p-6 shadow-sm sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 size-48 rounded-full bg-lime/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-10 size-44 rounded-full bg-forest/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20 ring-1 ring-forest/15">
              <LayoutDashboard className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold tracking-wider text-forest uppercase">
                Store Manager Workspace
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
                Store Overview
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Track your store&apos;s products, orders, and sales at a glance.
              </p>
              {status === "success" && overview?.store?.name ? (
                <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-forest/15 bg-cream/90 px-3.5 py-1.5 text-xs font-semibold text-forest shadow-2xs">
                  <Store className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Assigned Store: {overview.store.name}</span>
                </div>
              ) : null}
            </div>
          </div>

          <Link
            href="/dashboard/store-manager/orders"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream shadow-sm transition-colors hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Manage Orders
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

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
