import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { OrderTable } from "@/components/store-manager/orders/order-table";

export const metadata: Metadata = {
  title: "Manage Orders — GreenBasket",
};

export default function StoreManagerOrdersPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20">
          <ClipboardList className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-charcoal">
            Manage Orders
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review orders for your store and update their delivery progress.
          </p>
        </div>
      </div>

      <OrderTable />
    </div>
  );
}
