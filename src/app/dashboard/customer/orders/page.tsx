"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import {
  AlertCircle,
  AlertTriangle,
  Ban,
  Banknote,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShoppingBag,
  Store,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { ApiError } from "@/lib/api-client";
import {
  canVerifyOrderPayment,
  getCustomerOrderPaymentMethodLabel,
  getCustomerOrderPaymentStatusLabel,
  getCustomerOrderStoreStatuses,
  hasCancelledStorePortion,
  isCashOnDeliveryOrder,
  isOrderCancellable,
  isOrderPayable,
  type NormalizedCustomerOrderStoreStatus,
} from "@/lib/customer-orders";
import { cn } from "@/lib/utils";
import { cancelCustomerOrder, getCustomerOrders } from "@/services/orders";
import {
  createCheckoutSession,
  verifyCheckoutSession,
} from "@/services/payments";
import type {
  CustomerOrderItem,
  CustomerOrderListItem,
} from "@/types/order";
import { formatPrice } from "@/types/product";

const ORDERS_PER_PAGE = 10;

type OrderStatusFilter = "ALL" | "PENDING" | "CONFIRMED" | "CANCELLED";

const STATUS_FILTER_OPTIONS: ReadonlyArray<{
  value: OrderStatusFilter;
  label: string;
}> = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const ORDER_STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-lime/25 text-forest",
  CONFIRMED: "bg-forest text-cream",
  CANCELLED: "bg-destructive/10 text-destructive",
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  PAID: "bg-lime/30 text-forest",
  UNPAID: "bg-amber-100 text-amber-800",
};

const STORE_STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-lime/25 text-forest",
  CONFIRMED: "bg-forest text-cream",
  PROCESSING: "bg-amber-100 text-amber-800",
  READY_FOR_PICKUP: "bg-secondary text-forest",
  OUT_FOR_DELIVERY: "bg-accent text-forest",
  DELIVERED: "bg-lime/40 text-forest",
  CANCELLED: "bg-destructive/10 text-destructive",
};

function getDisplayOrderNumber(orderId: string): string {
  return orderId.slice(-6).toUpperCase();
}

function getOrderStoreLabel(items: CustomerOrderItem[]): string {
  const storeNames = new Set<string>();

  for (const item of items) {
    const storeName = item.storeName?.trim();
    if (storeName) {
      storeNames.add(storeName);
    }
  }

  if (storeNames.size === 0) {
    return "Store unavailable";
  }

  if (storeNames.size === 1) {
    return Array.from(storeNames)[0];
  }

  return "Multiple stores";
}

function getStoreDisplayName(
  store: NormalizedCustomerOrderStoreStatus
): string {
  const storeName = store.storeName?.trim();
  if (storeName) {
    return storeName;
  }

  return store.storeId ? "Store" : "Unresolved store";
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

function OrdersLoadingSkeleton() {
  return (
    <div
      aria-label="Loading orders"
      aria-busy="true"
      className="grid gap-5 lg:grid-cols-2"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="h-5 w-32 animate-pulse rounded-md bg-muted" />
              <div className="h-4 w-40 animate-pulse rounded-md bg-muted" />
            </div>
            <div className="flex gap-2">
              <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
              <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
            </div>
          </div>
          <div className="mt-5 space-y-2.5 border-t border-border/70 pt-4">
            <div className="h-4 w-3/4 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-1/2 animate-pulse rounded-md bg-muted" />
          </div>
          <div className="mt-5 flex items-center justify-between gap-4 border-t border-border/70 pt-4">
            <div className="h-6 w-24 animate-pulse rounded-md bg-muted" />
            <div className="h-9 w-28 animate-pulse rounded-full bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

function OrdersEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-lime/25 text-forest">
        <ShoppingBag className="size-8" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-charcoal">No orders yet</h2>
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
      className="flex flex-col items-center justify-center rounded-3xl border border-destructive/25 bg-card/70 px-6 py-16 text-center"
    >
      <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertCircle className="size-8" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-charcoal">
        Unable to load orders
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

interface OrderCardProps {
  order: CustomerOrderListItem;
  isPaying: boolean;
  isVerifying: boolean;
  isActionBusy: boolean;
  onPayNow: (order: CustomerOrderListItem) => void;
  onVerifyPayment: (order: CustomerOrderListItem) => void;
  onRequestCancel: (order: CustomerOrderListItem) => void;
}

function OrderCard({
  order,
  isPaying,
  isVerifying,
  isActionBusy,
  onPayNow,
  onVerifyPayment,
  onRequestCancel,
}: OrderCardProps) {
  const orderNumber = getDisplayOrderNumber(order._id);
  const storeLabel = getOrderStoreLabel(order.items);
  const storeStatuses = getCustomerOrderStoreStatuses(order);
  const cancelledStoreStatuses = storeStatuses.filter(
    (store) => store.status === "CANCELLED"
  );
  const hasCancelledStore = hasCancelledStorePortion(order);
  const isCashOnDelivery = isCashOnDeliveryOrder(order);
  const canCancel = isOrderCancellable(order);
  const canPay = isOrderPayable(order);
  const canVerifyPayment = canVerifyOrderPayment(order);
  const paymentMethodLabel = getCustomerOrderPaymentMethodLabel(order);
  const paymentStatusLabel = getCustomerOrderPaymentStatusLabel(order);
  const orderStatusStyle =
    ORDER_STATUS_STYLES[order.orderStatus] ?? "bg-muted text-charcoal";
  const paymentStatusStyle =
    PAYMENT_STATUS_STYLES[order.paymentStatus] ?? "bg-muted text-charcoal";
  const total = Number.isFinite(order.totalAmount) ? order.totalAmount : 0;

  return (
    <article className="flex h-full flex-col rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            Order number
          </p>
          <h2 className="mt-0.5 font-mono text-lg font-bold tracking-tight text-charcoal">
            #{orderNumber}
          </h2>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Store className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{storeLabel}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
              paymentStatusStyle
            )}
          >
            {paymentStatusLabel}
          </span>
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
              orderStatusStyle
            )}
          >
            {order.orderStatus}
          </span>
        </div>
      </div>

      {hasCancelledStore && order.orderStatus !== "CANCELLED" && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-charcoal">
              Part of this order was cancelled
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {cancelledStoreStatuses.length > 0
                ? `${cancelledStoreStatuses
                    .map((store) => getStoreDisplayName(store))
                    .join(", ")} cancelled. Unaffected stores continue as shown below.`
                : "One or more store portions were cancelled. Unaffected stores continue as shown below."}
            </p>
          </div>
        </div>
      )}

      <div className="mt-4 rounded-2xl border border-border/70 bg-cream/70 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Order date
            </p>
            <p className="mt-1 text-sm font-medium text-charcoal">
              {formatOrderDate(order.createdAt)}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {isCashOnDelivery ? (
                <Banknote
                  className="size-3.5 text-forest"
                  aria-hidden="true"
                />
              ) : (
                <CreditCard
                  className="size-3.5 text-forest"
                  aria-hidden="true"
                />
              )}
              Payment method
            </p>
            <p className="mt-1 text-sm font-medium text-charcoal">
              {paymentMethodLabel}
            </p>
          </div>

          {order.paidAt && (
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <CheckCircle2
                  className="size-3.5 text-forest"
                  aria-hidden="true"
                />
                Paid on
              </p>
              <p className="mt-1 text-sm font-medium text-charcoal">
                {formatOrderDate(order.paidAt)}
              </p>
            </div>
          )}
        </div>

        {(order.deliveryInfo?.customerName ||
          order.deliveryInfo?.contactNumber ||
          order.deliveryInfo?.address) && (
          <div className="mt-3 space-y-1.5 border-t border-border/70 pt-3 text-xs text-muted-foreground sm:text-sm">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Delivery details
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-charcoal">
              {order.deliveryInfo.customerName && (
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <User className="size-3.5 text-forest" aria-hidden="true" />
                  {order.deliveryInfo.customerName}
                </span>
              )}
              {order.deliveryInfo.contactNumber && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-3.5 text-forest" aria-hidden="true" />
                  {order.deliveryInfo.contactNumber}
                </span>
              )}
            </div>
            {order.deliveryInfo.address && (
              <p className="flex items-start gap-1.5 text-muted-foreground">
                <MapPin
                  className="mt-0.5 size-3.5 shrink-0 text-forest"
                  aria-hidden="true"
                />
                <span className="break-words">{order.deliveryInfo.address}</span>
              </p>
            )}
          </div>
        )}

        {storeStatuses.length > 0 && (
          <div className="mt-3 space-y-2 border-t border-border/70 pt-3">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Store fulfillment
            </p>
            <ul className="space-y-1.5">
              {storeStatuses.map((store, index) => {
                const isCancelled = store.status === "CANCELLED";
                const statusStyle =
                  STORE_STATUS_STYLES[store.status] ??
                  "bg-muted text-charcoal";

                return (
                  <li
                    key={`${store.storeId ?? store.storeName ?? "store"}-${index}`}
                    className={cn(
                      "flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm",
                      isCancelled
                        ? "border-destructive/25 bg-destructive/5"
                        : "border-border/70 bg-background/60"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Store
                        className={cn(
                          "size-3.5 shrink-0",
                          isCancelled ? "text-destructive" : "text-forest"
                        )}
                        aria-hidden="true"
                      />
                      <span
                        className={cn(
                          "truncate font-medium text-charcoal",
                          isCancelled && "text-muted-foreground line-through"
                        )}
                      >
                        {getStoreDisplayName(store)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold",
                        statusStyle
                      )}
                    >
                      {store.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {order.items.length > 0 && (
          <ul className="mt-3 space-y-2 border-t border-border/70 pt-3 text-sm text-charcoal">
            {order.items.map((item, index) => {
              const hasPrice =
                typeof item.price === "number" && Number.isFinite(item.price);
              const hasSubtotal =
                typeof item.subtotal === "number" &&
                Number.isFinite(item.subtotal);
              const matchingStoreStatus = storeStatuses.find(
                (store) =>
                  store.storeId != null &&
                  item.storeId != null &&
                  store.storeId === item.storeId
              );
              const itemStoreStatus =
                item.storeStatus ?? matchingStoreStatus?.status ?? null;
              const isItemCancelled = itemStoreStatus === "CANCELLED";

              return (
                <li
                  key={`${item.name ?? "item"}-${index}`}
                  className={cn(
                    "flex items-start justify-between gap-4",
                    isItemCancelled && "opacity-80"
                  )}
                >
                  <div className="min-w-0">
                    <span className="flex items-start gap-2">
                      <Package
                        className={cn(
                          "mt-0.5 size-3.5 shrink-0",
                          isItemCancelled ? "text-destructive" : "text-forest"
                        )}
                        aria-hidden="true"
                      />
                      <span className="flex min-w-0 flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "min-w-0 break-words font-medium",
                            isItemCancelled &&
                              "text-muted-foreground line-through"
                          )}
                        >
                          {item.name?.trim() || "Unnamed item"}
                        </span>
                        {isItemCancelled && (
                          <span className="inline-flex items-center rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-destructive uppercase">
                            Cancelled
                          </span>
                        )}
                      </span>
                    </span>
                    <p className="mt-0.5 pl-5.5 text-xs text-muted-foreground tabular-nums">
                      {hasPrice
                        ? `${formatPrice(item.price!)} × ${item.quantity}`
                        : `Qty: ${item.quantity}`}
                    </p>
                  </div>

                  <span
                    className={cn(
                      "shrink-0 font-semibold text-charcoal tabular-nums",
                      isItemCancelled && "text-muted-foreground line-through"
                    )}
                  >
                    {hasSubtotal
                      ? formatPrice(item.subtotal!)
                      : `× ${item.quantity}`}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            <CreditCard className="size-3.5" aria-hidden="true" />
            Total amount
          </p>
          <p className="mt-0.5 text-xl font-bold text-forest tabular-nums">
            {formatPrice(total)}
          </p>
        </div>

        {canCancel && (
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            {canPay ? (
              <>
                <Button
                  type="button"
                  size="sm"
                  disabled={isActionBusy}
                  onClick={() => onPayNow(order)}
                  className="h-9 w-full gap-2 rounded-full bg-forest px-4 text-cream shadow-sm hover:bg-forest/90 disabled:opacity-70 sm:w-auto"
                >
                  {isPaying ? (
                    <>
                      <Loader2
                        className="size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      Redirecting...
                    </>
                  ) : (
                    <>
                      <CreditCard className="size-3.5" aria-hidden="true" />
                      Pay Now
                    </>
                  )}
                </Button>

                {canVerifyPayment && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isActionBusy}
                    onClick={() => onVerifyPayment(order)}
                    className="h-9 w-full gap-2 rounded-full border-forest/25 px-4 text-forest hover:border-forest/40 hover:bg-forest/5 disabled:opacity-70 sm:w-auto"
                  >
                    {isVerifying ? (
                      <>
                        <Loader2
                          className="size-3.5 animate-spin"
                          aria-hidden="true"
                        />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <CheckCircle2
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        Verify Payment
                      </>
                    )}
                  </Button>
                )}
              </>
            ) : isCashOnDelivery ? (
              <p className="max-w-xs text-xs font-medium leading-relaxed text-muted-foreground sm:text-right">
                Pay in cash when your order is delivered.
              </p>
            ) : (
              <p className="max-w-xs text-xs font-medium leading-relaxed text-destructive sm:text-right">
                Pay Now is unavailable because part of this order was cancelled.
              </p>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isActionBusy}
              onClick={() => onRequestCancel(order)}
              className="h-9 w-full gap-2 rounded-full border-destructive/30 px-4 text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive disabled:opacity-70 sm:w-auto"
            >
              <Ban className="size-3.5" aria-hidden="true" />
              Cancel
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}

interface CancelOrderDialogProps {
  order: CustomerOrderListItem;
  onClose: () => void;
  onCancelled: () => Promise<void>;
}

function CancelOrderDialog({
  order,
  onClose,
  onCancelled,
}: CancelOrderDialogProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const cancellingRef = useRef(false);
  const orderNumber = getDisplayOrderNumber(order._id);

  const handleClose = () => {
    if (isCancelling || cancellingRef.current) return;
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isCancelling || cancellingRef.current) return;

    cancellingRef.current = true;
    setSubmitError(null);
    setIsCancelling(true);

    try {
      await cancelCustomerOrder(order._id);
      toast.success("Order cancelled successfully.");
      onClose();
      await onCancelled();
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Unable to cancel order. Please try again.";

      setSubmitError(message);
      toast.error(message);
    } finally {
      cancellingRef.current = false;
      setIsCancelling(false);
    }
  };

  return (
    <Dialog.Root
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isCancelling && !cancellingRef.current) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-charcoal/45 backdrop-blur-sm transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <Dialog.Popup className="w-full max-w-md rounded-3xl border border-border/80 bg-card p-5 shadow-2xl shadow-forest/15 outline-none transition-all duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                  <Ban className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <Dialog.Title className="text-xl font-bold tracking-tight text-charcoal">
                    Cancel Order
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                    Confirm before cancelling this unpaid order.
                  </Dialog.Description>
                </div>
              </div>

              <Dialog.Close
                disabled={isCancelling}
                aria-label="Close cancel order dialog"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-charcoal focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
              >
                <X className="size-4.5" aria-hidden="true" />
              </Dialog.Close>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3.5 text-sm text-destructive"
              >
                <AlertTriangle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-semibold text-charcoal">
                    Cancel order{" "}
                    <span className="font-mono font-bold text-destructive">
                      #{orderNumber}
                    </span>
                    ?
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    This action cannot be undone. The order will be marked as
                    cancelled.
                  </p>
                </div>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                >
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">Could not cancel order</p>
                    <p className="mt-0.5 text-xs">{submitError}</p>
                  </div>
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  disabled={isCancelling}
                  className="h-11 rounded-full border-border px-6 text-charcoal hover:border-forest/30 hover:bg-forest/5 hover:text-forest"
                >
                  Keep Order
                </Button>
                <Button
                  type="submit"
                  disabled={isCancelling}
                  className="h-11 min-w-44 gap-2 rounded-full bg-destructive px-6 text-sm font-semibold text-white shadow-md shadow-destructive/20 hover:bg-destructive/90 disabled:opacity-70"
                >
                  {isCancelling ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Cancelling...
                    </>
                  ) : (
                    <>
                      <Ban className="size-4" aria-hidden="true" />
                      Cancel Order
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function CustomerOrdersPage() {
  const { refreshCart } = useCart();
  const [orders, setOrders] = useState<CustomerOrderListItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);
  const [orderToCancel, setOrderToCancel] =
    useState<CustomerOrderListItem | null>(null);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const payingRef = useRef(false);
  const [verifyingOrderId, setVerifyingOrderId] = useState<string | null>(null);
  const verifyingRef = useRef(false);
  const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>("ALL");
  const [currentPage, setCurrentPage] = useState<number>(1);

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

  const refreshOrders = useCallback(async () => {
    try {
      const items = await getCustomerOrders();
      setOrders(items);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Unable to refresh orders. Please try again."
      );
    }
  }, []);

  const handlePayNow = useCallback(async (order: CustomerOrderListItem) => {
    if (payingRef.current || verifyingRef.current || !isOrderPayable(order)) {
      return;
    }

    payingRef.current = true;
    setPayingOrderId(order._id);

    try {
      const session = await createCheckoutSession(order._id);

      if (!session?.checkoutUrl) {
        throw new Error("Unable to start Stripe Checkout. Please try again.");
      }

      window.location.assign(session.checkoutUrl);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Unable to start Stripe Checkout. Please try again.";
      toast.error(message);
      payingRef.current = false;
      setPayingOrderId(null);
    }
  }, []);

  const handleVerifyPayment = useCallback(
    async (order: CustomerOrderListItem) => {
      const sessionId = order.stripeSessionId?.trim();
      if (
        verifyingRef.current ||
        payingRef.current ||
        !canVerifyOrderPayment(order) ||
        !sessionId
      ) {
        return;
      }

      verifyingRef.current = true;
      setVerifyingOrderId(order._id);

      try {
        const result = await verifyCheckoutSession({
          orderId: order._id,
          sessionId,
        });

        if (result.paymentStatus !== "PAID") {
          toast.error(
            "Payment is not completed yet. You can continue with Pay Now."
          );
          return;
        }

        await refreshOrders();
        void refreshCart();
        toast.success(
          result.alreadyProcessed
            ? "Payment was already confirmed for this order."
            : "Payment verified and order confirmed."
        );
      } catch (err) {
        const message =
          err instanceof ApiError || err instanceof Error
            ? err.message
            : "Unable to verify payment right now. Please try again.";
        toast.error(message);

        if (err instanceof ApiError && err.status === 409) {
          await refreshOrders();
        }
      } finally {
        verifyingRef.current = false;
        setVerifyingOrderId(null);
      }
    },
    [refreshCart, refreshOrders]
  );

  const handleRequestCancel = useCallback((order: CustomerOrderListItem) => {
    setOrderToCancel(order);
  }, []);

  const handleCloseCancelDialog = useCallback(() => {
    setOrderToCancel(null);
  }, []);

  const handleStatusFilterChange = useCallback(
    (nextFilter: OrderStatusFilter) => {
      setStatusFilter(nextFilter);
      setCurrentPage(1);
    },
    []
  );

  const filteredOrders = useMemo(() => {
    if (statusFilter === "ALL") {
      return orders;
    }
    return orders.filter((order) => order.orderStatus === statusFilter);
  }, [orders, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ORDERS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * ORDERS_PER_PAGE;
    return filteredOrders.slice(start, start + ORDERS_PER_PAGE);
  }, [filteredOrders, safePage]);

  const activeFilterLabel =
    STATUS_FILTER_OPTIONS.find((option) => option.value === statusFilter)
      ?.label ?? "All";

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border/80 bg-card/70 p-5 shadow-xs sm:p-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-lime/25 px-3.5 py-1 text-xs font-semibold tracking-wide text-forest uppercase">
          <Package className="size-3.5 text-forest" aria-hidden="true" />
          My Orders
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
          Your Orders
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Track your GreenBasket purchases, check payment and delivery status,
          and cancel eligible unpaid orders.
        </p>
      </section>

      {isLoading ? (
        <OrdersLoadingSkeleton />
      ) : error && orders.length === 0 ? (
        <OrdersErrorState message={error} onRetry={handleRetry} />
      ) : orders.length === 0 ? (
        <OrdersEmptyState />
      ) : (
        <div className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive sm:flex-row sm:items-center"
            >
              <p className="flex items-start gap-2">
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRetry}
                className="h-8 gap-1.5 rounded-full border-destructive/30 px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Refresh
              </Button>
            </div>
          )}

          <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div
              role="group"
              aria-label="Filter orders by status"
              className="flex flex-wrap items-center gap-2"
            >
              {STATUS_FILTER_OPTIONS.map((option) => {
                const isSelected = statusFilter === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleStatusFilterChange(option.value)}
                    className={cn(
                      "inline-flex h-9 items-center rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      isSelected
                        ? "bg-forest text-cream shadow-xs"
                        : "border border-border bg-background text-charcoal hover:border-forest/30 hover:bg-forest/5 hover:text-forest"
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <p className="text-sm text-muted-foreground tabular-nums">
              <span className="font-semibold text-charcoal">
                {filteredOrders.length}
              </span>{" "}
              {filteredOrders.length === 1 ? "order" : "orders"}
              {statusFilter !== "ALL"
                ? ` (${activeFilterLabel.toLowerCase()})`
                : ""}
            </p>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-14 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-lime/25 text-forest">
                <Package className="size-7" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-charcoal">
                No {activeFilterLabel.toLowerCase()} orders found
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                You do not have any orders with status{" "}
                <span className="font-semibold text-charcoal">
                  {activeFilterLabel}
                </span>
                . Try selecting another status filter.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleStatusFilterChange("ALL")}
                className="mt-5 h-10 rounded-full px-5 font-semibold text-forest"
              >
                Show All Orders
              </Button>
            </div>
          ) : (
            <>
              <div className="grid gap-5 lg:grid-cols-2">
                {paginatedOrders.map((order) => (
                  <OrderCard
                    key={order._id}
                    order={order}
                    isPaying={payingOrderId === order._id}
                    isVerifying={verifyingOrderId === order._id}
                    isActionBusy={
                      payingOrderId !== null || verifyingOrderId !== null
                    }
                    onPayNow={handlePayNow}
                    onVerifyPayment={handleVerifyPayment}
                    onRequestCancel={handleRequestCancel}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Orders pagination"
                  className="flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs"
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                    className="h-9 gap-1.5 rounded-full px-4"
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                    Previous
                  </Button>

                  <p className="text-sm font-medium text-muted-foreground tabular-nums">
                    Page{" "}
                    <span className="font-semibold text-charcoal">
                      {safePage}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-charcoal">
                      {totalPages}
                    </span>
                  </p>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage >= totalPages}
                    onClick={() =>
                      setCurrentPage((page) => Math.min(totalPages, page + 1))
                    }
                    className="h-9 gap-1.5 rounded-full px-4"
                  >
                    Next
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Button>
                </nav>
              )}
            </>
          )}
        </div>
      )}

      {orderToCancel && (
        <CancelOrderDialog
          order={orderToCancel}
          onClose={handleCloseCancelDialog}
          onCancelled={refreshOrders}
        />
      )}
    </div>
  );
}
