"use client";

import { useRef, useState } from "react";
import { AlertCircle, Ban, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CancelStoreOrderDialog } from "@/components/store-manager/orders/cancel-store-order-dialog";
import { ApiError } from "@/lib/api-client";
import { canStoreManagerCancelOrder } from "@/lib/store-manager-orders";
import { cn } from "@/lib/utils";
import {
  updateStoreOrderStatus,
  type StoreOrderStatus,
  type UpdateStoreOrderStatusResponse,
} from "@/services/store-manager/orders/orders";

interface NextStatusAction {
  target: StoreOrderStatus;
  label: string;
  successMessage: string;
}

const NEXT_ACTION_BY_STATUS: Partial<
  Record<StoreOrderStatus, NextStatusAction>
> = {
  PENDING: {
    target: "CONFIRMED",
    label: "Confirm Order",
    successMessage: "Order confirmed.",
  },
  CONFIRMED: {
    target: "PROCESSING",
    label: "Start Processing",
    successMessage: "Order moved to processing.",
  },
  PROCESSING: {
    target: "READY_FOR_PICKUP",
    label: "Ready for Delivery",
    successMessage: "Order marked Ready for Delivery.",
  },
  READY_FOR_PICKUP: {
    target: "OUT_FOR_DELIVERY",
    label: "Out for Delivery",
    successMessage: "Order is out for delivery.",
  },
  OUT_FOR_DELIVERY: {
    target: "DELIVERED",
    label: "Mark as Delivered",
    successMessage: "Order marked as Delivered.",
  },
};

export interface OrderStatusActionsProps {
  orderId: string;
  orderStatus: StoreOrderStatus | null;
  paymentMethod?: string | null;
  paymentStatus?: string | null;
  statusVersion: number;
  onUpdated?: (response: UpdateStoreOrderStatusResponse) => void;
}

interface LocalStatusState {
  /** Prop values this override was created against. */
  baseStatus: StoreOrderStatus | null;
  baseVersion: number;
  status: StoreOrderStatus | null;
  version: number;
  successMessage: string | null;
  errorMessage: string | null;
  isStaleConflict: boolean;
}

const STALE_CONFLICT_MESSAGE =
  "This order was updated by someone else. Refresh the orders list and try again.";

export function OrderStatusActions({
  orderId,
  orderStatus,
  paymentMethod,
  paymentStatus,
  statusVersion,
  onUpdated,
}: OrderStatusActionsProps) {
  const [localState, setLocalState] = useState<LocalStatusState | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const updatingRef = useRef(false);

  const hasActiveOverride =
    localState !== null &&
    localState.baseStatus === orderStatus &&
    localState.baseVersion === statusVersion;

  const activeStatus = hasActiveOverride ? localState.status : orderStatus;
  const activeVersion = hasActiveOverride
    ? localState.version
    : statusVersion;
  const successMessage = hasActiveOverride
    ? localState.successMessage
    : null;
  const errorMessage = hasActiveOverride ? localState.errorMessage : null;
  const isStaleConflict = hasActiveOverride
    ? localState.isStaleConflict
    : false;

  const action = activeStatus
    ? NEXT_ACTION_BY_STATUS[activeStatus] ?? null
    : null;
  const canCancel = canStoreManagerCancelOrder(paymentStatus, paymentMethod);

  if (!action && !successMessage && !errorMessage) {
    return null;
  }

  const handleUpdate = async () => {
    if (!action || updatingRef.current) {
      return;
    }

    const requestAction = action;
    const displayedStatus = activeStatus;
    const displayedVersion = activeVersion;

    updatingRef.current = true;
    setIsUpdating(true);

    try {
      const response = await updateStoreOrderStatus(orderId, {
        orderStatus: requestAction.target,
        statusVersion: displayedVersion,
      });

      const nextStatus = response.orderStatus ?? requestAction.target;
      const nextVersion =
        typeof response.statusVersion === "number"
          ? response.statusVersion
          : displayedVersion + 1;

      setLocalState({
        baseStatus: orderStatus,
        baseVersion: statusVersion,
        status: nextStatus,
        version: nextVersion,
        successMessage: requestAction.successMessage,
        errorMessage: null,
        isStaleConflict: false,
      });
      toast.success(requestAction.successMessage);
      onUpdated?.(response);
    } catch (error) {
      const staleConflict =
        error instanceof ApiError && error.status === 409;
      const message = staleConflict
        ? STALE_CONFLICT_MESSAGE
        : error instanceof Error && error.message
          ? error.message
          : "Unable to update order status. Please try again.";

      setLocalState({
        baseStatus: orderStatus,
        baseVersion: statusVersion,
        status: displayedStatus,
        version: displayedVersion,
        successMessage: null,
        errorMessage: message,
        isStaleConflict: staleConflict,
      });
      toast.error(message);
    } finally {
      updatingRef.current = false;
      setIsUpdating(false);
    }
  };

  const handleCancelled = (response: UpdateStoreOrderStatusResponse) => {
    const nextVersion =
      typeof response.statusVersion === "number"
        ? response.statusVersion
        : activeVersion + 1;

    setLocalState({
      baseStatus: orderStatus,
      baseVersion: statusVersion,
      status: response.orderStatus ?? "CANCELLED",
      version: nextVersion,
      successMessage: "Order cancelled for your store.",
      errorMessage: null,
      isStaleConflict: false,
    });
    setIsCancelDialogOpen(false);
    toast.success("Order cancelled for your store.");
    onUpdated?.(response);
  };

  return (
    <div className="flex flex-col items-start gap-2">
      {action && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => void handleUpdate()}
            disabled={isUpdating}
            aria-busy={isUpdating}
            className="h-8 gap-1.5 rounded-full bg-forest px-3.5 font-semibold text-cream shadow-xs hover:bg-forest/90"
          >
            {isUpdating ? (
              <>
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                Updating...
              </>
            ) : (
              action.label
            )}
          </Button>

          {canCancel && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCancelDialogOpen(true)}
              disabled={isUpdating}
              className="h-8 gap-1.5 rounded-full border-destructive/30 px-3.5 font-semibold text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive disabled:opacity-70"
            >
              <Ban className="size-3.5" aria-hidden="true" />
              Cancel
            </Button>
          )}
        </div>
      )}

      {successMessage && (
        <p
          role="status"
          aria-live="polite"
          className="flex items-start gap-1.5 text-xs font-medium text-forest"
        >
          <CheckCircle2
            className="mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          />
          <span>{successMessage}</span>
        </p>
      )}

      {errorMessage && (
        <div
          role="alert"
          className={cn(
            "flex items-start gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs leading-relaxed",
            isStaleConflict
              ? "border-amber-300/70 bg-amber-50 text-amber-900"
              : "border-destructive/25 bg-destructive/5 text-destructive"
          )}
        >
          <AlertCircle
            className="mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          />
          <span>{errorMessage}</span>
        </div>
      )}

      {canCancel && isCancelDialogOpen && (
        <CancelStoreOrderDialog
          orderId={orderId}
          paymentMethod={paymentMethod}
          paymentStatus={paymentStatus}
          statusVersion={activeVersion}
          onClose={() => setIsCancelDialogOpen(false)}
          onCancelled={handleCancelled}
        />
      )}
    </div>
  );
}
