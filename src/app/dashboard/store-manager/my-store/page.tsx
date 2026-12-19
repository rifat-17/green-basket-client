import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Warehouse } from "lucide-react";
import { MyStoreProducts } from "@/components/store-manager/products/my-store-products";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My Store — GreenBasket",
};

export default function StoreManagerMyStorePage() {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20">
            <Warehouse className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-charcoal">
              My Store Products
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              View and manage the products available in your store.
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/store-manager/add-product"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 gap-2 self-start rounded-full bg-forest px-5 font-semibold text-cream shadow-md shadow-forest/20 hover:bg-forest/90 sm:self-auto"
          )}
        >
          <Plus className="size-4" aria-hidden="true" />
          Add Product
        </Link>
      </div>

      <MyStoreProducts />
    </div>
  );
}
