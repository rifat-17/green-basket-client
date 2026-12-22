"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  Banknote,
  CalendarDays,
  CreditCard,
  MapPin,
  Package,
  Phone,
  ReceiptText,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getStoreOrderPaymentMethodLabel,
  getStoreOrderPaymentStatusLabel,
  isStoreOrderCashOnDelivery,
} from "@/lib/store-manager-orders";
import { cn } from "@/lib/utils";
import type { StoreOrder } from "@/services/store-manager/orders/orders";
import { formatPrice } from "@/types/product";

export interface OrderDetailsDialogProps {
  order: StoreOrder | null;
  onClose: () => void;
}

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

function getDisplayOrderNumber(orderId: string): string {
  return orderId.slice(-6).toUpperCase();
}

function formatDate(value: string | null | undefined, fallback: string): string {
  if (!value) {
    return fallback;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return fallback;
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

export function OrderDetailsDialog({
  order,
  onClose,
}: OrderDetailsDialogProps) {
  if (!order) {
    return null;
  }

  const customerName =
    order.deliveryInfo?.customerName?.trim() ||
    order.customerName?.trim() ||
    "Customer unavailable";
  const contactNumber =
    order.deliveryInfo?.contactNumber?.trim() || "Not provided";
  const address = order.deliveryInfo?.address?.trim() || "Not provided";
  const items = Array.isArray(order.items) ? order.items : [];
  const storeSubtotal = Number.isFinite(order.storeSubtotal)
    ? order.storeSubtotal
    : 0;
  const isCashOnDelivery = isStoreOrderCashOnDelivery(order);
  const paymentMethodLabel = getStoreOrderPaymentMethodLabel(order);
  const paymentStatusLabel = getStoreOrderPaymentStatusLabel(order);
  const paymentDateText = formatDate(
    order.paidAt,
    order.paymentStatus === "PAID" ? "Date unavailable" : "Not paid yet"
  );
  const codPaymentDetailText = order.paidAt
    ? `Paid on ${formatDate(order.paidAt, "delivery")}`
    : order.paymentStatus === "PAID"
      ? "Paid on delivery"
      : "Payment due on delivery";

  return (
    <Dialog.Root
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-charcoal/45 backdrop-blur-sm transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <Dialog.Popup className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border/80 bg-card p-5 shadow-2xl shadow-forest/15 outline-none transition-all duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 sm:p-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20">
                  <ReceiptText className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Dialog.Title className="text-xl font-bold tracking-tight text-charcoal">
                      Order{" "}
                      <span className="font-mono">
                        #{getDisplayOrderNumber(order._id)}
                      </span>
                    </Dialog.Title>
                    <StatusBadge
                      status={order.paymentStatus}
                      styles={PAYMENT_STATUS_STYLES}
                      label={paymentStatusLabel}
                    />
                    <StatusBadge
                      status={order.orderStatus}
                      styles={ORDER_STATUS_STYLES}
                    />
                  </div>
                  <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                    Store-specific items, delivery details, and payment summary.
                  </Dialog.Description>
                </div>
              </div>

              <Dialog.Close
                aria-label="Close order details dialog"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-charcoal focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <X className="size-4.5" aria-hidden="true" />
              </Dialog.Close>
            </div>

            <div className="mt-6 space-y-5">
              {/* Dates & Store Subtotal */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-border/80 bg-cream/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    <CalendarDays className="size-3.5" aria-hidden="true" />
                    Order Date
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-charcoal">
                    {formatDate(order.createdAt, "Date unavailable")}
                  </p>
                </div>

                <div className="rounded-2xl border border-border/80 bg-cream/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {isCashOnDelivery ? (
                      <Banknote className="size-3.5" aria-hidden="true" />
                    ) : (
                      <CreditCard className="size-3.5" aria-hidden="true" />
                    )}
                    Payment
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-charcoal">
                    {paymentMethodLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {isCashOnDelivery
                      ? codPaymentDetailText
                      : paymentDateText}
                  </p>
                </div>

                <div className="rounded-2xl border border-forest/20 bg-lime/15 p-3.5">
                  <p className="text-xs font-semibold tracking-wide text-forest uppercase">
                    Store Subtotal
                  </p>
                  <p className="mt-1.5 text-lg font-bold text-forest tabular-nums">
                    {formatPrice(storeSubtotal)}
                  </p>
                </div>
              </div>

              {/* Customer & Delivery Information */}
              <section className="rounded-2xl border border-border/80 bg-card p-4">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Customer &amp; Delivery Information
                </h3>
                <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                  <div className="flex items-start gap-2.5">
                    <User
                      className="mt-0.5 size-4 shrink-0 text-forest"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        Customer Name
                      </dt>
                      <dd className="font-medium text-charcoal">
                        {customerName}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Phone
                      className="mt-0.5 size-4 shrink-0 text-forest"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        Contact Number
                      </dt>
                      <dd className="font-medium text-charcoal">
                        {contactNumber}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 sm:col-span-2">
                    <MapPin
                      className="mt-0.5 size-4 shrink-0 text-forest"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        Delivery Address
                      </dt>
                      <dd className="font-medium text-charcoal">{address}</dd>
                    </div>
                  </div>
                </dl>
              </section>

              {/* Products */}
              <section className="overflow-hidden rounded-2xl border border-border/80 bg-card">
                <div className="flex items-center justify-between border-b border-border/80 bg-cream/60 px-4 py-3">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    <Package className="size-3.5" aria-hidden="true" />
                    Order Items ({items.length})
                  </h3>
                </div>

                {items.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                    No product items recorded for your store.
                  </p>
                ) : (
                  <>
                    {/* Desktop items table */}
                    <div className="hidden overflow-x-auto sm:block">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-border/70 text-xs font-semibold text-muted-foreground">
                          <tr>
                            <th scope="col" className="px-4 py-2.5">
                              Product
                            </th>
                            <th scope="col" className="px-4 py-2.5 text-right">
                              Unit Price
                            </th>
                            <th scope="col" className="px-4 py-2.5 text-right">
                              Qty
                            </th>
                            <th scope="col" className="px-4 py-2.5 text-right">
                              Subtotal
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/70">
                          {items.map((item, index) => {
                            const unitPrice =
                              typeof item.price === "number" &&
                              Number.isFinite(item.price)
                                ? item.price
                                : 0;
                            const quantity =
                              typeof item.quantity === "number" &&
                              Number.isFinite(item.quantity)
                                ? item.quantity
                                : 0;
                            const subtotal = Number.isFinite(item.subtotal)
                              ? item.subtotal
                              : unitPrice * quantity;

                            return (
                              <tr key={`${item.productId ?? "item"}-${index}`}>
                                <td className="px-4 py-3 font-medium text-charcoal">
                                  {item.name?.trim() || "Unnamed product"}
                                </td>
                                <td className="px-4 py-3 text-right text-muted-foreground tabular-nums">
                                  {formatPrice(unitPrice)}
                                </td>
                                <td className="px-4 py-3 text-right text-charcoal tabular-nums">
                                  {quantity}
                                </td>
                                <td className="px-4 py-3 text-right font-semibold text-charcoal tabular-nums">
                                  {formatPrice(subtotal)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile items list */}
                    <ul className="divide-y divide-border/70 sm:hidden">
                      {items.map((item, index) => {
                        const unitPrice =
                          typeof item.price === "number" &&
                          Number.isFinite(item.price)
                            ? item.price
                            : 0;
                        const quantity =
                          typeof item.quantity === "number" &&
                          Number.isFinite(item.quantity)
                            ? item.quantity
                            : 0;
                        const subtotal = Number.isFinite(item.subtotal)
                          ? item.subtotal
                          : unitPrice * quantity;

                        return (
                          <li
                            key={`${item.productId ?? "item"}-${index}`}
                            className="flex items-start justify-between gap-3 px-4 py-3 text-sm"
                          >
                            <div>
                              <p className="font-medium text-charcoal">
                                {item.name?.trim() || "Unnamed product"}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                                {quantity} &times; {formatPrice(unitPrice)}
                              </p>
                            </div>
                            <span className="font-semibold text-charcoal tabular-nums">
                              {formatPrice(subtotal)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}

                <div className="flex items-center justify-between border-t border-border/80 bg-cream/60 px-4 py-3">
                  <span className="text-sm font-semibold text-charcoal">
                    Store Subtotal
                  </span>
                  <span className="text-base font-bold text-forest tabular-nums">
                    {formatPrice(storeSubtotal)}
                  </span>
                </div>
              </section>
            </div>

            <div className="mt-6 flex justify-end border-t border-border/70 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-10 rounded-full border-border px-5 text-charcoal hover:border-forest/30 hover:bg-forest/5 hover:text-forest"
              >
                Close
              </Button>
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
