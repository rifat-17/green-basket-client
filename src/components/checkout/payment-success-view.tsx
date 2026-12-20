"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  verifyCheckoutSession,
  type VerifyCheckoutSessionResponse,
} from "@/services/payments";
import { formatPrice } from "@/types/product";

type VerificationState = "verifying" | "paid" | "error";

export interface PaymentSuccessViewProps {
  orderId: string | null;
  sessionId: string | null;
}

function formatPaidAt(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getMissingParamsError(
  orderId: string | null,
  sessionId: string | null
): string | null {
  if (!orderId && !sessionId) {
    return "Missing order and Stripe session references in the return URL. Please check your orders page to confirm payment.";
  }

  if (!orderId) {
    return "Missing order reference in the return URL. Please check your orders page to confirm payment.";
  }

  if (!sessionId) {
    return "Missing Stripe session reference in the return URL. Please check your orders page to confirm payment.";
  }

  return null;
}

export function PaymentSuccessView({
  orderId,
  sessionId,
}: PaymentSuccessViewProps) {
  const { refreshCart } = useCart();
  const hasRefreshedCartRef = useRef(false);
  const isVerifyingRef = useRef(false);

  const missingParamsError = getMissingParamsError(orderId, sessionId);
  const canVerify = Boolean(orderId && sessionId);

  const [state, setState] = useState<VerificationState>(
    canVerify ? "verifying" : "error"
  );
  const [order, setOrder] = useState<VerifyCheckoutSessionResponse | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(
    missingParamsError
  );
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!orderId || !sessionId) {
      return;
    }

    if (isVerifyingRef.current) {
      return;
    }

    let isCancelled = false;
    const controller = new AbortController();
    isVerifyingRef.current = true;

    const runVerification = async () => {
      try {
        const result = await verifyCheckoutSession(
          { orderId, sessionId },
          controller.signal
        );

        if (isCancelled) return;

        if (result.paymentStatus !== "PAID") {
          setOrder(null);
          setErrorMessage(
            "Payment has not been confirmed yet. Please retry verification or check your orders."
          );
          setState("error");
          return;
        }

        setOrder(result);
        setErrorMessage(null);
        setState("paid");

        if (!hasRefreshedCartRef.current) {
          hasRefreshedCartRef.current = true;
          void refreshCart();
        }
      } catch (error) {
        if (isCancelled) return;

        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        const message =
          error instanceof ApiError || error instanceof Error
            ? error.message
            : "Unable to verify your payment. Please try again.";
        setOrder(null);
        setErrorMessage(message);
        setState("error");
      } finally {
        if (!isCancelled) {
          isVerifyingRef.current = false;
        }
      }
    };

    void runVerification();

    return () => {
      isCancelled = true;
      isVerifyingRef.current = false;
      controller.abort();
    };
  }, [orderId, sessionId, retryCount, refreshCart]);

  const handleRetry = () => {
    if (!canVerify || isVerifyingRef.current) return;
    setState("verifying");
    setErrorMessage(null);
    setRetryCount((count) => count + 1);
  };

  const displayOrderId = order?._id ?? orderId;
  const formattedPaidAt = formatPaidAt(order?.paidAt ?? null);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-10">
        {state === "verifying" && (
          <div className="flex flex-col items-center text-center" role="status">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-lime/25 text-forest">
              <Loader2 className="size-8 animate-spin" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-2xl font-bold tracking-tight text-charcoal">
              Verifying Your Payment
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Please wait a moment while we verify your Stripe Checkout session
              with our server.
            </p>
            {displayOrderId && (
              <p className="mt-4 rounded-full border border-border bg-cream px-4 py-1.5 text-xs font-semibold text-charcoal">
                Order ID: <span className="font-mono">{displayOrderId}</span>
              </p>
            )}
          </div>
        )}

        {state === "paid" && order && (
          <div className="flex flex-col items-center text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-lime/30 text-forest">
              <CheckCircle2 className="size-9" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
              Payment Successful
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Thank you for your order! Your payment has been verified and your
              groceries are being prepared.
            </p>

            <dl className="mt-6 w-full space-y-3 rounded-2xl border border-border/80 bg-cream/70 p-4 text-left text-sm sm:p-5">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Order ID</dt>
                <dd className="font-mono font-semibold text-charcoal">
                  {order._id}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Payment Status</dt>
                <dd className="inline-flex items-center rounded-full bg-lime/30 px-2.5 py-0.5 text-xs font-semibold text-forest">
                  {order.paymentStatus}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Order Status</dt>
                <dd className="font-semibold text-charcoal">
                  {order.orderStatus}
                </dd>
              </div>
              {formattedPaidAt && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Paid At</dt>
                  <dd className="font-medium text-charcoal">
                    {formattedPaidAt}
                  </dd>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-4 border-t border-border/70 pt-3">
                <dt className="font-semibold text-charcoal">Total Paid</dt>
                <dd className="text-xl font-bold text-forest tabular-nums">
                  {formatPrice(order.totalAmount)}
                </dd>
              </div>
            </dl>

            <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/dashboard/customer/orders"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 gap-2 rounded-full bg-forest px-6 font-semibold text-cream shadow-sm hover:bg-forest/90"
                )}
              >
                View My Orders
              </Link>
              <Link
                href="/shop"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 gap-2 rounded-full px-6 font-semibold text-forest"
                )}
              >
                <ShoppingBag className="size-4" aria-hidden="true" />
                Continue Shopping
              </Link>
            </div>
          </div>
        )}

        {state === "error" && (
          <div className="flex flex-col items-center text-center" role="alert">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertCircle className="size-8" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-2xl font-bold tracking-tight text-charcoal">
              Payment Verification Failed
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {errorMessage ||
                "We could not verify your Stripe Checkout session right now."}
            </p>
            {displayOrderId && (
              <p className="mt-4 rounded-full border border-border bg-cream px-4 py-1.5 text-xs font-semibold text-charcoal">
                Order ID: <span className="font-mono">{displayOrderId}</span>
              </p>
            )}
            <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
              {canVerify && (
                <Button
                  type="button"
                  size="lg"
                  onClick={handleRetry}
                  className="h-11 gap-2 rounded-full bg-forest px-6 font-semibold text-cream shadow-sm hover:bg-forest/90"
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                  Retry Verification
                </Button>
              )}
              <Link
                href="/dashboard/customer/orders"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-full px-6 font-semibold text-forest"
                )}
              >
                View My Orders
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
