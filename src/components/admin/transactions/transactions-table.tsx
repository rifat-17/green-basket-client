import { Ban, CheckCircle2, Clock, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  AdminTransaction,
  AdminTransactionStatus,
} from "@/services/admin/transactions/transactions";

export interface TransactionsTableProps {
  transactions: AdminTransaction[];
}

const STATUS_BADGE_MAP: Record<
  AdminTransactionStatus,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  SUCCEEDED: {
    label: "Succeeded",
    className: "bg-lime/25 text-forest",
    icon: CheckCircle2,
  },
  PENDING: {
    label: "Pending",
    className: "bg-amber-100 text-amber-800",
    icon: Clock,
  },
  FAILED: {
    label: "Failed",
    className: "bg-destructive/10 text-destructive",
    icon: XCircle,
  },
  EXPIRED: {
    label: "Expired",
    className: "bg-muted text-muted-foreground",
    icon: Ban,
  },
};

function formatCurrencyAmount(amount: number, currency: string): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const code = (currency || "USD").trim().toUpperCase();

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `${code} ${safeAmount.toFixed(2)}`;
  }
}

function formatTransactionDate(
  paidAt: string | null,
  createdAt: string | null
): string {
  const raw = paidAt || createdAt;
  if (!raw) return "—";

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function TransactionStatusBadge({
  status,
}: {
  status: AdminTransactionStatus;
}) {
  const config = STATUS_BADGE_MAP[status] ?? {
    label: status,
    className: "bg-muted text-muted-foreground",
    icon: Clock,
  };
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        config.className
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {config.label}
    </span>
  );
}

export function TransactionsTable({ transactions }: TransactionsTableProps) {
  return (
    <div className="space-y-4">
      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm lg:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border/70 bg-muted/40 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <th className="px-5 py-3.5">Transaction ID</th>
                <th className="px-5 py-3.5">Order Number</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {transactions.map((tx) => {
                const status = tx.paymentStatus || tx.status;
                const currencyCode = (tx.currency || "USD").toUpperCase();

                return (
                  <tr
                    key={tx.id}
                    className="transition-colors hover:bg-muted/25"
                  >
                    <td className="px-5 py-4">
                      <span
                        title={tx.transactionId}
                        className="inline-block max-w-44 truncate font-mono text-xs font-medium text-charcoal"
                      >
                        {tx.transactionId}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        title={tx.orderNumber ?? undefined}
                        className="inline-block max-w-36 truncate font-mono text-xs text-muted-foreground"
                      >
                        {tx.orderNumber || "—"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-charcoal">
                          {tx.customerName?.trim() || "Unknown Customer"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {tx.customerEmail?.trim() || "—"}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="font-bold text-charcoal tabular-nums">
                        {formatCurrencyAmount(tx.amount, currencyCode)}
                      </span>
                      <span className="ml-1.5 text-xs font-medium text-muted-foreground">
                        {currencyCode}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <TransactionStatusBadge status={status} />
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground whitespace-nowrap">
                      {formatTransactionDate(tx.paidAt, tx.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile / Tablet Card List */}
      <div className="grid gap-3 lg:hidden">
        {transactions.map((tx) => {
          const status = tx.paymentStatus || tx.status;
          const currencyCode = (tx.currency || "USD").toUpperCase();

          return (
            <article
              key={tx.id}
              className="rounded-3xl border border-border/80 bg-card p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-charcoal">
                    {tx.customerName?.trim() || "Unknown Customer"}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {tx.customerEmail?.trim() || "—"}
                  </p>
                </div>
                <TransactionStatusBadge status={status} />
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-2.5 border-t border-border/70 pt-3 text-xs">
                <div>
                  <dt className="text-muted-foreground">Amount</dt>
                  <dd className="mt-0.5 font-bold text-charcoal tabular-nums">
                    {formatCurrencyAmount(tx.amount, currencyCode)}{" "}
                    <span className="font-medium text-muted-foreground">
                      {currencyCode}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Date</dt>
                  <dd className="mt-0.5 font-medium text-charcoal">
                    {formatTransactionDate(tx.paidAt, tx.createdAt)}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-muted-foreground">Transaction ID</dt>
                  <dd
                    title={tx.transactionId}
                    className="mt-0.5 truncate font-mono text-charcoal"
                  >
                    {tx.transactionId}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-muted-foreground">Order Number</dt>
                  <dd
                    title={tx.orderNumber ?? undefined}
                    className="mt-0.5 truncate font-mono text-charcoal"
                  >
                    {tx.orderNumber || "—"}
                  </dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>
    </div>
  );
}
