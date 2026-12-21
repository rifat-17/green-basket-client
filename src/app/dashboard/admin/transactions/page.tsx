"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TransactionsTable } from "@/components/admin/transactions/transactions-table";
import { cn } from "@/lib/utils";
import {
  getAdminTransactions,
  type AdminTransaction,
  type AdminTransactionFilter,
  type AdminTransactionsPagination,
} from "@/services/admin/transactions/transactions";

type FetchStatus = "loading" | "success" | "error";

const PAGE_LIMIT = 10;

const FILTER_OPTIONS: { label: string; value: AdminTransactionFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Succeeded", value: "SUCCEEDED" },
  { label: "Pending", value: "PENDING" },
  { label: "Failed", value: "FAILED" },
  { label: "Expired", value: "EXPIRED" },
];

function TransactionsLoadingSkeleton() {
  return (
    <div
      aria-label="Loading transactions"
      aria-busy="true"
      className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm"
    >
      <div className="divide-y divide-border/70">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div className="space-y-2">
              <div className="h-4 w-44 animate-pulse rounded-md bg-muted" />
              <div className="h-3.5 w-32 animate-pulse rounded-md bg-muted" />
            </div>
            <div className="flex items-center gap-3">
              <div className="h-5 w-20 animate-pulse rounded-md bg-muted" />
              <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TransactionsErrorState({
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
        Unable to load transactions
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

function TransactionsEmptyState({
  filter,
  onResetFilter,
}: {
  filter: AdminTransactionFilter;
  onResetFilter: () => void;
}) {
  const isFiltered = filter !== "ALL";

  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-border/80 bg-card/70 px-6 py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-lime/25 text-forest">
        <CreditCard className="size-8" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-xl font-bold text-charcoal">
        {isFiltered ? "No matching transactions" : "No transactions yet"}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {isFiltered
          ? `There are no ${filter.toLowerCase()} transactions right now.`
          : "Customer payment transactions will appear here once orders are placed."}
      </p>
      {isFiltered && (
        <Button
          type="button"
          variant="outline"
          onClick={onResetFilter}
          className="mt-6 rounded-full border-forest/25 px-5 font-semibold text-forest hover:bg-forest/5"
        >
          Show All Transactions
        </Button>
      )}
    </div>
  );
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [pagination, setPagination] =
    useState<AdminTransactionsPagination | null>(null);
  const [statusFilter, setStatusFilter] =
    useState<AdminTransactionFilter>("ALL");
  const [page, setPage] = useState(1);
  const [fetchStatus, setFetchStatus] = useState<FetchStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTransactions() {
      setFetchStatus("loading");
      setErrorMessage(null);

      try {
        const data = await getAdminTransactions({
          status: statusFilter,
          page,
          limit: PAGE_LIMIT,
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setTransactions(
            Array.isArray(data?.transactions) ? data.transactions : []
          );
          setPagination(data?.pagination ?? null);
          setFetchStatus("success");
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
            : "Unable to load transactions. Please try again."
        );
        setFetchStatus("error");
      }
    }

    void loadTransactions();

    return () => controller.abort();
  }, [statusFilter, page, reloadToken]);

  const handleFilterChange = useCallback((nextFilter: AdminTransactionFilter) => {
    setStatusFilter(nextFilter);
    setPage(1);
  }, []);

  const handleRetry = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  const total = pagination?.total ?? transactions.length;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20">
          <CreditCard className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-charcoal">
            Transactions
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor Stripe payment records, statuses, and order references.
          </p>
        </div>
      </div>

      {/* Filter Pills + Count */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter transactions by status"
          className="flex flex-wrap gap-2"
        >
          {FILTER_OPTIONS.map((option) => {
            const isActive = statusFilter === option.value;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleFilterChange(option.value)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  isActive
                    ? "bg-forest text-cream shadow-sm"
                    : "border border-border/80 bg-card text-charcoal hover:bg-muted"
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {fetchStatus === "success" && (
          <p className="text-xs font-medium text-muted-foreground">
            {total} {total === 1 ? "transaction" : "transactions"} found
          </p>
        )}
      </div>

      {fetchStatus === "loading" ? (
        <TransactionsLoadingSkeleton />
      ) : fetchStatus === "error" ? (
        <TransactionsErrorState
          message={
            errorMessage ?? "Unable to load transactions. Please try again."
          }
          onRetry={handleRetry}
        />
      ) : transactions.length === 0 ? (
        <TransactionsEmptyState
          filter={statusFilter}
          onResetFilter={() => handleFilterChange("ALL")}
        />
      ) : (
        <>
          <TransactionsTable transactions={transactions} />

          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-sm">
              <p className="text-xs font-medium text-muted-foreground">
                Page {pagination?.page ?? page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!pagination?.hasPreviousPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="gap-1 rounded-full"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!pagination?.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                  className="gap-1 rounded-full"
                >
                  Next
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
