"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, LayoutDashboard, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminOverviewCharts } from "@/components/admin/overview/overview-charts";
import { AdminOverviewStatsGrid } from "@/components/admin/overview/overview-stats";
import {
  getAdminOverview,
  type AdminOverviewStats,
} from "@/services/admin/overview/overview";
import {
  getAdminTransactions,
  type AdminTransaction,
} from "@/services/admin/transactions/transactions";

type FetchStatus = "loading" | "success" | "error";

const EMPTY_ADMIN_STATS: AdminOverviewStats = {
  totalCustomers: 0,
  totalStoreManagers: 0,
  totalStores: 0,
  totalProducts: 0,
  totalOrders: 0,
  pendingOrders: 0,
  deliveredOrders: 0,
  totalRevenue: 0,
};

function normalizeStats(
  data: Partial<AdminOverviewStats> | null | undefined
): AdminOverviewStats {
  if (!data) {
    return EMPTY_ADMIN_STATS;
  }

  return {
    totalCustomers: Number.isFinite(data.totalCustomers)
      ? Number(data.totalCustomers)
      : 0,
    totalStoreManagers: Number.isFinite(data.totalStoreManagers)
      ? Number(data.totalStoreManagers)
      : 0,
    totalStores: Number.isFinite(data.totalStores)
      ? Number(data.totalStores)
      : 0,
    totalProducts: Number.isFinite(data.totalProducts)
      ? Number(data.totalProducts)
      : 0,
    totalOrders: Number.isFinite(data.totalOrders)
      ? Number(data.totalOrders)
      : 0,
    pendingOrders: Number.isFinite(data.pendingOrders)
      ? Number(data.pendingOrders)
      : 0,
    deliveredOrders: Number.isFinite(data.deliveredOrders)
      ? Number(data.deliveredOrders)
      : 0,
    totalRevenue: Number.isFinite(data.totalRevenue)
      ? Number(data.totalRevenue)
      : 0,
  };
}

function OverviewLoadingSkeleton() {
  return (
    <div
      aria-label="Loading admin overview"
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
                <div className="h-4 w-28 animate-pulse rounded-md bg-muted" />
                <div className="h-9 w-20 animate-pulse rounded-md bg-muted" />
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
        <div className="h-72 animate-pulse rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6 lg:col-span-2" />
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
        Unable to load admin overview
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

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [status, setStatus] = useState<FetchStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [transactionsTotalCount, setTransactionsTotalCount] = useState<
    number | undefined
  >(undefined);
  const [revenueStatus, setRevenueStatus] = useState<FetchStatus>("loading");
  const [revenueError, setRevenueError] = useState<string | null>(null);
  const [revenueReloadToken, setRevenueReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOverview() {
      setStatus("loading");
      setErrorMessage(null);

      try {
        const data = await getAdminOverview({ signal: controller.signal });

        if (!controller.signal.aborted) {
          setStats(normalizeStats(data));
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
            : "Unable to load admin overview. Please try again."
        );
        setStatus("error");
      }
    }

    void loadOverview();

    return () => controller.abort();
  }, [reloadToken]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRecentTransactions() {
      setRevenueStatus("loading");
      setRevenueError(null);

      try {
        const data = await getAdminTransactions({
          status: "ALL",
          page: 1,
          limit: 50,
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setTransactions(
            Array.isArray(data?.transactions) ? data.transactions : []
          );
          setTransactionsTotalCount(data?.pagination?.total);
          setRevenueStatus("success");
        }
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof DOMException && error.name === "AbortError")
        ) {
          return;
        }

        setRevenueError(
          error instanceof Error && error.message
            ? error.message
            : "Unable to load recent transactions."
        );
        setRevenueStatus("error");
      }
    }

    void loadRecentTransactions();

    return () => controller.abort();
  }, [revenueReloadToken]);

  const handleRetry = useCallback(() => {
    setReloadToken((token) => token + 1);
    setRevenueReloadToken((token) => token + 1);
  }, []);

  const handleRetryRevenue = useCallback(() => {
    setRevenueReloadToken((token) => token + 1);
  }, []);

  const resolvedStats = stats ?? EMPTY_ADMIN_STATS;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20">
          <LayoutDashboard className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-charcoal">
            Admin Overview
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor marketplace customers, store managers, orders, and revenue.
          </p>
        </div>
      </div>

      {status === "loading" ? (
        <OverviewLoadingSkeleton />
      ) : status === "error" ? (
        <OverviewErrorState
          message={
            errorMessage ?? "Unable to load admin overview. Please try again."
          }
          onRetry={handleRetry}
        />
      ) : (
        <>
          <AdminOverviewStatsGrid stats={resolvedStats} />
          <AdminOverviewCharts
            stats={resolvedStats}
            transactions={transactions}
            transactionsTotalCount={transactionsTotalCount}
            revenueStatus={revenueStatus}
            revenueError={revenueError}
            onRetryRevenue={handleRetryRevenue}
          />
        </>
      )}
    </div>
  );
}
