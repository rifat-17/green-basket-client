import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  PackageOpen,
  ShoppingBag,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { StoreManagerRecentOrder } from "@/services/store-manager/overview/overview";
import { formatPrice } from "@/types/product";

const RECENT_ORDERS_LIMIT = 5;

const ORDER_STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-lime/25 text-forest ring-1 ring-forest/15",
  CONFIRMED: "bg-forest text-cream ring-1 ring-forest/20",
  PROCESSING: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  READY_FOR_PICKUP: "bg-secondary text-forest ring-1 ring-forest/15",
  OUT_FOR_DELIVERY: "bg-accent text-forest ring-1 ring-forest/15",
  DELIVERED: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  CANCELLED: "bg-destructive/10 text-destructive ring-1 ring-destructive/20",
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  PAID: "bg-lime/30 text-forest ring-1 ring-forest/15",
  UNPAID: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
};

export interface RecentOrdersProps {
  orders: StoreManagerRecentOrder[];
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

function StatusBadge({
  status,
  styles,
}: {
  status: string | null;
  styles: Record<string, string>;
}) {
  const style = (status && styles[status]) || "bg-muted text-charcoal";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        style
      )}
    >
      {formatStatusLabel(status)}
    </span>
  );
}

function getCustomerName(order: StoreManagerRecentOrder): string {
  return order.customerName?.trim() || "Customer unavailable";
}

function getStoreSubtotal(order: StoreManagerRecentOrder): number {
  return Number.isFinite(order.storeSubtotal) ? order.storeSubtotal : 0;
}

function RecentOrdersEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-lime/25 text-forest ring-1 ring-forest/15">
        <PackageOpen className="size-7" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-charcoal">
        No recent orders yet
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Orders containing products from your store will appear here once
        customers check out.
      </p>
    </div>
  );
}

export function RecentOrders({ orders }: RecentOrdersProps) {
  const latestOrders = Array.isArray(orders)
    ? orders.slice(0, RECENT_ORDERS_LIMIT)
    : [];

  return (
    <section
      aria-labelledby="store-manager-recent-orders-heading"
      className="overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-sm"
    >
      <div className="flex flex-col gap-3 border-b border-border/70 bg-gradient-to-r from-cream/90 via-card to-lime/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-forest ring-1 ring-forest/15">
            <ShoppingBag className="size-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Activity
            </p>
            <h2
              id="store-manager-recent-orders-heading"
              className="mt-0.5 text-xl font-bold tracking-tight text-charcoal"
            >
              Recent Orders
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              The 5 most recent orders for your store.
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/store-manager/orders"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-forest/15 bg-card px-4 py-2 text-sm font-semibold text-forest shadow-2xs transition-colors hover:bg-forest hover:text-cream focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          View all orders
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {latestOrders.length === 0 ? (
        <RecentOrdersEmptyState />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left text-sm">
              <caption className="sr-only">
                Recent orders containing items from your store
              </caption>
              <thead className="border-b border-border/70 bg-cream/70 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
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
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {latestOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="transition-colors hover:bg-cream/50"
                  >
                    <td className="px-5 py-3.5">
                      <span className="font-mono font-bold tracking-tight text-charcoal">
                        #{getDisplayOrderNumber(order._id)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-medium text-charcoal">
                        {getCustomerName(order)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-muted-foreground whitespace-nowrap">
                        {formatOrderDate(order.createdAt)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-forest tabular-nums whitespace-nowrap">
                        {formatPrice(getStoreSubtotal(order))}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        status={order.paymentStatus}
                        styles={PAYMENT_STATUS_STYLES}
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        status={order.orderStatus}
                        styles={ORDER_STATUS_STYLES}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-4 p-4 md:hidden">
            {latestOrders.map((order) => (
              <article
                key={order._id}
                className="rounded-[1.5rem] border border-border/80 bg-card p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <span className="font-mono font-bold tracking-tight text-charcoal">
                    #{getDisplayOrderNumber(order._id)}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      status={order.paymentStatus}
                      styles={PAYMENT_STATUS_STYLES}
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
                      {getCustomerName(order)}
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
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <ShoppingBag
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      Store subtotal
                    </dt>
                    <dd className="text-right font-bold text-forest tabular-nums">
                      {formatPrice(getStoreSubtotal(order))}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default RecentOrders;
