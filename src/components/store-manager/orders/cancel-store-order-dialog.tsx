"use client";

import { useRef, useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  AlertCircle,
  AlertTriangle,
  Ban,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { isStoreOrderCashOnDelivery } from "@/lib/store-manager-orders";
import {
  updateStoreOrderStatus,
  type UpdateStoreOrderStatusResponse,
} from "@/services/store-manager/orders/orders";

export interface CancelStoreOrderDialogProps {
  orderId: string;
  paymentMethod?: string | null;
  paymentStatus?: string | null;
  statusVersion: number;
  onClose: () => void;
  onCancelled: (response: UpdateStoreOrderStatusResponse) => void;
}

function getDisplayOrderNumber(orderId: string): string {
  return orderId.slice(-6).toUpperCase();
}

export function CancelStoreOrderDialog({
  orderId,
  paymentMethod,
  paymentStatus,
  statusVersion,
  onClose,
  onCancelled,
}: CancelStoreOrderDialogProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const cancellingRef = useRef(false);
  const isUnpaidCashOnDelivery =
    isStoreOrderCashOnDelivery({ paymentMethod }) &&
    paymentStatus === "UNPAID";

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
      const response = await updateStoreOrderStatus(orderId, {
        orderStatus: "CANCELLED",
        statusVersion,
      });
      onCancelled(response);
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Unable to cancel this order. Please try again.";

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
                    Cancel Store Order
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                    Confirm before cancelling fulfillment for your store.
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
                      #{getDisplayOrderNumber(orderId)}
                    </span>
                    ?
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {isUnpaidCashOnDelivery
                      ? "This cancels only your store's fulfillment. Other stores in a shared order are unaffected. This action cannot be undone."
                      : "This cancels only your store's fulfillment. Other stores in a shared order are unaffected, and payment is not refunded automatically. This action cannot be undone."}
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
                  aria-busy={isCancelling}
                  className="h-11 min-w-48 gap-2 rounded-full bg-destructive px-6 text-sm font-semibold text-white shadow-md shadow-destructive/20 hover:bg-destructive/90 disabled:opacity-70"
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
                      Cancel Fulfillment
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
