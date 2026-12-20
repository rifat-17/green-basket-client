import Link from "next/link";
import { ArrowLeft, ClipboardList, XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PaymentCancelViewProps {
  orderId: string | null;
}

export function PaymentCancelView({ orderId }: PaymentCancelViewProps) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-10">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <XCircle className="size-9" aria-hidden="true" />
          </div>

          <h2 className="mt-5 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
            Checkout Cancelled
          </h2>

          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Your Stripe checkout session was cancelled and no payment was
            confirmed. Your basket is still saved if you would like to try
            again.
          </p>

          {orderId && (
            <p className="mt-4 rounded-full border border-border bg-cream px-4 py-1.5 text-xs font-semibold text-charcoal">
              Order ID: <span className="font-mono">{orderId}</span>
            </p>
          )}

          <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/dashboard/customer/checkout"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 gap-2 rounded-full bg-forest px-6 font-semibold text-cream shadow-sm hover:bg-forest/90"
              )}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Return to Checkout
            </Link>

            <Link
              href="/dashboard/customer/orders"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 gap-2 rounded-full px-6 font-semibold text-forest"
              )}
            >
              <ClipboardList className="size-4" aria-hidden="true" />
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
