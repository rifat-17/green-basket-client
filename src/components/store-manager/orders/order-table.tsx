"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  PackageOpen,
  RefreshCw,
  ShoppingBag,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderDetailsDialog } from "@/components/store-manager/orders/order-details-dialog";
import { OrderStatusActions } from "@/components/store-manager/orders/order-status-actions";
import {
  getStoreOrderPaymentMethodLabel,
  getStoreOrderPaymentStatusLabel,
} from "@/lib/store-manager-orders";
import { cn } from "@/lib/utils";
import {
  getStoreOrders,
  type StoreOrder,
  type StoreOrdersPagination,
  type UpdateStoreOrderStatusResponse,
} from "@/services/store-manager/orders/orders";
import { formatPrice } from "@/types/product";

const ORDERS_PER_PAGE = 8;

type FetchStatus = "loading" | "success" | "error";

const ORDER_STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-lime/25 text-forest",
  CONFIRMED: "bg-forest text-cream",
  PROCESSING: "bg-amber-100 text-amber-800",
  READY_FOR_PICKUP: "bg-secondary text-forest",
  OUT_FOR_DELIVERY: "bg-accent text-forest",
  DELIVERED: "bg-lime/40 text-forest",
  CANCELLED: "bg-destructive/10 text-destructive",
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  PAID: "bg-lime/30 text-forest",
  UNPAID: "bg-amber-100 text-amber-800",
};

const ACTIONABLE_STATUSES = new Set<NonNullable<StoreOrder["orderStatus"]>>([
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_PICKUP",
  "OUT_FOR_DELIVERY",
]);

function hasStatusAction(status: StoreOrder["orderStatus"]): boolean {
  return status !== null && ACTIONABLE_STATUSES.has(status);
}

function getDisplayOrderNumber(orderId: string): string {
  return orderId.slice(-6).toUpperCase();
}

function formatOrderDate(value: string | null): string {
  if (!value) {
    return "Date unavailable";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatStatusLabel(status: string | null): string {
  if (!status) {
    return "Unknown";
  }

  return status
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function StatusBadge({
  status,
  styles,
  label,
}: {
  status: string | null;
  styles: Record<string, string>;
  label?: string;
}) {
  const style = (status && styles[status]) || "bg-muted text-charcoal";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        style
      )}
    >
      {label ?? formatStatusLabel(status)}
    </span>
  );
}

function getItemCount(order: StoreOrder): number {
  return Array.isArray(order.items) ? order.items.length : 0;
}

function OrderNumberCell({ order }: { order: StoreOrder }) {
  const itemCount = getItemCount(order);

  return (
    <div>
      <span className="font-mono font-bold tracking-tight text-charcoal">
        #{getDisplayOrderNumber(order._id)}
      </span>
      <p className="mt-0.5 text-xs text-muted-foreground">
        {itemCount} {itemCount === 1 ? "item" : "items"}
      </p>
    </div>
  );
}

function OrdersTableSkeleton() {
  return (
    <div
      aria-label="Loading store orders"
      aria-busy="true"
      className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm"
    >
      <div className="hidden border-b border-border/80 bg-cream/70 px-5 py-3.5 md:block">
        <div className="h-3.5 w-56 animate-pulse rounded-full bg-muted" />
      </div>

      <div className="hidden divide-y divide-border/70 md:block">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-7 items-center gap-4 px-5 py-4"
          >
            <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-28 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-32 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-16 animate-pulse rounded-md bg-muted" />
            <div className="h-6 w-16 animate-pulse rounded-full bg-muted" />
            <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
            <div className="ml-auto h-8 w-28 animate-pulse rounded-full bg-muted" />
          </div>
        ))}
      </div>

      <div className="divide-y divide-border/70 md:hidden">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="space-y-3 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
                <div className="h-3 w-16 animate-pulse rounded-md bg-muted" />
              </div>
              <div className="flex gap-2">
                <div className="h-6 w-16 animate-pulse rounded-full bg-muted" />
                <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
              </div>
            </div>
            <div className="h-4 w-3/4 animate-pulse rounded-md bg-muted" />
            <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3">
              <div className="h-3.5 w-28 animate-pulse rounded-md bg-muted" />
              <div className="h-5 w-16 animate-pulse rounded-md bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrdersEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-lime/25 text-forest">
        <PackageOpen className="size-7" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-charcoal">
        No orders for your store yet
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Orders containing products from your store will appear here as soon as
        customers check out.
      </p>
    </div>
  );
}

function OrdersErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-3xl border border-destructive/25 bg-card px-6 py-16 text-center"
    >
      <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertCircle className="size-7" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-charcoal">
        Unable to load store orders
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      <Button
        type="button"
        onClick={onRetry}
        className="mt-6 h-10 gap-2 rounded-full bg-forest px-6 font-semibold text-cream hover:bg-forest/90"
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        Try Again
      </Button>
    </div>
  );
}

function OrdersPagination({
  pagination,
  onPageChange,
}: {
  pagination: StoreOrdersPagination;
  onPageChange: (page: number) => void;
}) {
  const start =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const end = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3.5 shadow-sm sm:flex-row">
      <p className="text-sm text-muted-foreground">
        Showing{" "}
        <span className="font-semibold text-charcoal tabular-nums">
          {start}-{end}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-charcoal tabular-nums">
          {pagination.total}
        </span>{" "}
        orders
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.max(1, pagination.page - 1))}
          disabled={!pagination.hasPreviousPage}
          aria-label="Previous page"
          className="h-9 gap-1 rounded-full border-forest/20 px-3 text-forest hover:border-forest/40 hover:bg-forest/5"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        <span className="px-1 text-sm font-medium text-charcoal whitespace-nowrap">
          Page <span className="font-bold">{pagination.page}</span> of{" "}
          <span className="font-bold">{pagination.totalPages}</span>
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(pagination.page + 1)}
          disabled={!pagination.hasNextPage}
          aria-label="Next page"
          className="h-9 gap-1 rounded-full border-forest/20 px-3 text-forest hover:border-forest/40 hover:bg-forest/5"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

function OrderTableRows({
  orders,
  onOrderUpdated,
  onViewDetails,
}: {
  orders: StoreOrder[];
  onOrderUpdated: (response: UpdateStoreOrderStatusResponse) => void;
  onViewDetails: (order: StoreOrder) => void;
}) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left text-sm">
            <caption className="sr-only">
              Orders containing items from your store
            </caption>
            <thead className="border-b border-border/80 bg-cream/70 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-5 py-3.5">
                  Order
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Customer
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Date
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Store Subtotal
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Payment
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Order Status
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {orders.map((order) => (
                <tr
                  key={order._id}
                  className="transition-colors hover:bg-cream/50"
                >
                  <td className="px-5 py-3.5">
                    <OrderNumberCell order={order} />
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-medium text-charcoal">
                      {order.customerName?.trim() || "Customer unavailable"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-muted-foreground whitespace-nowrap">
                      {formatOrderDate(order.createdAt)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-bold text-forest tabular-nums whitespace-nowrap">
                      {formatPrice(
                        Number.isFinite(order.storeSubtotal)
                          ? order.storeSubtotal
                          : 0
                      )}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-col items-start gap-1">
                      <StatusBadge
                        status={order.paymentStatus}
                        styles={PAYMENT_STATUS_STYLES}
                        label={getStoreOrderPaymentStatusLabel(order)}
                      />
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {getStoreOrderPaymentMethodLabel(order)}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge
                      status={order.orderStatus}
                      styles={ORDER_STATUS_STYLES}
                    />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onViewDetails(order)}
                        className="h-8 gap-1.5 rounded-full border-forest/20 px-3 font-semibold text-forest hover:border-forest/40 hover:bg-forest/5"
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                        Details
                      </Button>
                      <OrderStatusActions
                        orderId={order._id}
                        orderStatus={order.orderStatus}
                        paymentMethod={order.paymentMethod}
                        paymentStatus={order.paymentStatus}
                        statusVersion={order.statusVersion}
                        onUpdated={onOrderUpdated}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile cards */}
      <div className="space-y-4 md:hidden">
        {orders.map((order) => (
          <article
            key={order._id}
            className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <OrderNumberCell order={order} />
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  status={order.paymentStatus}
                  styles={PAYMENT_STATUS_STYLES}
                  label={getStoreOrderPaymentStatusLabel(order)}
                />
                <StatusBadge
                  status={order.orderStatus}
                  styles={ORDER_STATUS_STYLES}
                />
              </div>
            </div>

            <dl className="mt-4 space-y-2.5 border-t border-border/70 pt-3 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <User className="size-3.5 shrink-0" aria-hidden="true" />
                  Customer
                </dt>
                <dd className="text-right font-medium text-charcoal">
                  {order.customerName?.trim() || "Customer unavailable"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <CalendarDays
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  Date
                </dt>
                <dd className="text-right text-charcoal">
                  {formatOrderDate(order.createdAt)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <CreditCard
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  Payment method
                </dt>
                <dd className="text-right font-medium text-charcoal">
                  {getStoreOrderPaymentMethodLabel(order)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <ShoppingBag
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  Store subtotal
                </dt>
                <dd className="text-right font-bold text-forest tabular-nums">
                  {formatPrice(
                    Number.isFinite(order.storeSubtotal)
                      ? order.storeSubtotal
                      : 0
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-col gap-2.5 border-t border-border/70 pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onViewDetails(order)}
                className="h-9 w-full gap-1.5 rounded-full border-forest/20 font-semibold text-forest hover:border-forest/40 hover:bg-forest/5"
              >
                <Eye className="size-3.5" aria-hidden="true" />
                View Order Details
              </Button>
              {hasStatusAction(order.orderStatus) && (
                <OrderStatusActions
                  orderId={order._id}
                  orderStatus={order.orderStatus}
                  paymentMethod={order.paymentMethod}
                  paymentStatus={order.paymentStatus}
                  statusVersion={order.statusVersion}
                  onUpdated={onOrderUpdated}
                />
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export function OrderTable() {
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [pagination, setPagination] = useState<StoreOrdersPagination | null>(
    null
  );
  const [status, setStatus] = useState<FetchStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<StoreOrder | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrders() {
      setStatus("loading");
      setErrorMessage(null);

      try {
        const data = await getStoreOrders({
          page,
          limit: ORDERS_PER_PAGE,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setOrders(Array.isArray(data.orders) ? data.orders : []);
        setPagination(data.pagination ?? null);
        setStatus("success");
      } catch (error) {
        if (controller.signal.aborted) return;

        setErrorMessage(
          error instanceof Error && error.message
            ? error.message
            : "Unable to load store orders. Please try again."
        );
        setStatus("error");
      }
    }

    void loadOrders();

    return () => controller.abort();
  }, [page, reloadToken]);

  const handleRetry = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  const handlePageChange = useCallback((nextPage: number) => {
    setPage(nextPage);
  }, []);

  const handleOrderUpdated = useCallback(
    (response: UpdateStoreOrderStatusResponse) => {
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === response._id
            ? {
                ...order,
                orderStatus: response.orderStatus,
                statusVersion:
                  typeof response.statusVersion === "number"
                    ? response.statusVersion
                    : order.statusVersion,
              }
            : order
        )
      );
      setSelectedOrder((current) =>
        current && current._id === response._id
          ? {
              ...current,
              orderStatus: response.orderStatus,
              statusVersion:
                typeof response.statusVersion === "number"
                  ? response.statusVersion
                  : current.statusVersion,
            }
          : current
      );
      setReloadToken((token) => token + 1);
    },
    []
  );

  if (status === "loading") {
    return <OrdersTableSkeleton />;
  }

  if (status === "error") {
    return (
      <OrdersErrorState
        message={
          errorMessage ??
          "We could not load your store orders right now. Please try again."
        }
        onRetry={handleRetry}
      />
    );
  }

  if (orders.length === 0) {
    return <OrdersEmptyState />;
  }

  return (
    <div className="space-y-5">
      <OrderTableRows
        orders={orders}
        onOrderUpdated={handleOrderUpdated}
        onViewDetails={setSelectedOrder}
      />
      {pagination && (
        <OrdersPagination
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      )}
      <OrderDetailsDialog
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
