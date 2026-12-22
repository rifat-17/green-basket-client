export interface StoreOrderPaymentLike {
  paymentStatus?: string | null;
  paymentMethod?: string | null;
}

function isCashOnDeliveryPaymentMethod(
  paymentMethod: string | null | undefined
): boolean {
  return paymentMethod === "CASH_ON_DELIVERY";
}

function formatPaymentStatusLabel(status: string | null | undefined): string {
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

export function isStoreOrderCashOnDelivery(
  order: StoreOrderPaymentLike
): boolean {
  return isCashOnDeliveryPaymentMethod(order.paymentMethod);
}

export function canStoreManagerCancelOrder(
  paymentStatus: string | null | undefined,
  paymentMethod?: string | null
): boolean {
  if (isCashOnDeliveryPaymentMethod(paymentMethod)) {
    return paymentStatus === "UNPAID";
  }

  return paymentStatus === "PAID";
}

export function getStoreOrderPaymentMethodLabel(
  order: StoreOrderPaymentLike
): string {
  return isStoreOrderCashOnDelivery(order) ? "Cash on Delivery" : "Stripe Card";
}

export function getStoreOrderPaymentStatusLabel(
  order: StoreOrderPaymentLike
): string {
  if (isStoreOrderCashOnDelivery(order) && order.paymentStatus === "UNPAID") {
    return "Payment due on delivery";
  }

  return formatPaymentStatusLabel(order.paymentStatus);
}
