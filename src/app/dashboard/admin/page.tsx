"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  PackageOpen,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminOverviewCharts } from "@/components/admin/overview/overview-charts";
import { AdminOverviewStatsGrid } from "@/components/admin/overview/overview-stats";
import { cn } from "@/lib/utils";
import {
  getAdminOverview,
  type AdminOverviewStats,
} from "@/services/admin/overview/overview";
import {
  getAdminTransactions,
  type AdminTransaction,
  type AdminTransactionStatus,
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
            className="rounded-[1.5rem] border border-border/80 bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2.5">
                <div className="h-3.5 w-28 animate-pulse rounded-md bg-muted" />
                <div className="h-9 w-20 animate-pulse rounded-md bg-muted" />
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
        <div className="h-80 animate-pulse rounded-[2rem] border border-border/80 bg-card p-5 shadow-sm sm:p-6 lg:col-span-2" />
      </div>

      <div className="h-72 animate-pulse rounded-[2rem] border border-border/80 bg-card p-5 shadow-sm sm:p-6" />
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

const TX_STATUS_STYLES: Record<AdminTransactionStatus, string> = {
  SUCCEEDED: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  PENDING: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  FAILED: "bg-destructive/10 text-destructive ring-1 ring-destructive/20",
  EXPIRED: "bg-muted text-muted-foreground ring-1 ring-border",
};

const txUsdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatTxDate(value: string | null): string {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function RecentActivitySection({
  transactions,
  status,
  error,
  onRetry,
}: {
  transactions: AdminTransaction[];
  status: FetchStatus;
  error: string | null;
  onRetry: () => void;
}) {
  const recentTransactions = transactions.slice(0, 5);

  return (
    <section
      aria-labelledby="admin-recent-activity-heading"
      className="overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-sm"
    >
      <div className="flex flex-col gap-3 border-b border-border/70 bg-gradient-to-r from-cream/90 via-card to-lime/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-forest ring-1 ring-forest/15">
            <CreditCard className="size-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Recent Activity
            </p>
            <h3
              id="admin-recent-activity-heading"
              className="mt-0.5 text-xl font-bold tracking-tight text-charcoal"
            >
              Latest Transactions
            </h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              The 5 most recent payment transactions across the marketplace.
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/admin/transactions"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-forest/15 bg-card px-4 py-2 text-sm font-semibold text-forest shadow-2xs transition-colors hover:bg-forest hover:text-cream focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          View all transactions
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {status === "loading" ? (
        <div className="divide-y divide-border/70">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex items-center gap-3">
                <div className="size-10 animate-pulse rounded-xl bg-muted" />
                <div className="space-y-2">
                  <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                  <div className="h-3.5 w-44 animate-pulse rounded bg-muted" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
                <div className="h-5 w-16 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : status === "error" ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/20">
            <AlertCircle className="size-6" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-semibold text-charcoal">
            Unable to load recent transactions
          </p>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            {error ?? "Please try again."}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="mt-4 gap-1.5 rounded-full"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Retry
          </Button>
        </div>
      ) : recentTransactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-lime/25 text-forest ring-1 ring-forest/15">
            <PackageOpen className="size-7" aria-hidden="true" />
          </div>
          <h4 className="mt-4 text-lg font-bold text-charcoal">
            No transactions yet
          </h4>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Marketplace payment transactions will appear here once customers
            place orders.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {recentTransactions.map((tx) => {
            const txStatus = tx.status ?? tx.paymentStatus;
            const statusStyle =
              TX_STATUS_STYLES[txStatus] ??
              "bg-muted text-charcoal ring-1 ring-border";
            const displayRef = tx.orderNumber
              ? `#${tx.orderNumber}`
              : `#${tx.transactionId.slice(-6).toUpperCase()}`;
            const customerLabel =
              tx.customerName?.trim() ||
              tx.customerEmail?.trim() ||
              "Customer";

            return (
              <div
                key={tx.id || tx.transactionId}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-cream/55 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4"
              >
                <div className="flex items-start gap-3 sm:items-center">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime/20 text-forest ring-1 ring-forest/15">
                    <CreditCard className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-charcoal">
                        {displayRef}
                      </span>
                      <span className="text-xs font-medium text-charcoal">
                        {customerLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="size-3 shrink-0" aria-hidden="true" />
                      <span>{formatTxDate(tx.paidAt ?? tx.createdAt)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
                      statusStyle
                    )}
                  >
                    {txStatus.charAt(0) + txStatus.slice(1).toLowerCase()}
                  </span>
                  <span className="text-sm font-bold text-forest tabular-nums whitespace-nowrap">
                    {txUsdFormatter.format(
                      Number.isFinite(tx.amount) ? tx.amount : 0
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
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
                Admin Workspace
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
                Admin Overview
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Monitor marketplace customers, store managers, orders, and revenue.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/admin/transactions"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream shadow-sm transition-colors hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            View Transactions
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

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
        <div className="space-y-6">
          <AdminOverviewStatsGrid stats={resolvedStats} />
          <AdminOverviewCharts
            stats={resolvedStats}
            transactions={transactions}
            transactionsTotalCount={transactionsTotalCount}
            revenueStatus={revenueStatus}
            revenueError={revenueError}
            onRetryRevenue={handleRetryRevenue}
          />
          <RecentActivitySection
            transactions={transactions}
            status={revenueStatus}
            error={revenueError}
            onRetry={handleRetryRevenue}
          />
        </div>
      )}
    </div>
  );
}
