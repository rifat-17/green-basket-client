export function canStoreManagerCancelOrder(
  paymentStatus: string | null | undefined
): boolean {
  return paymentStatus === "PAID";
}
