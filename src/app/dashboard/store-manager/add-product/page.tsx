import type { Metadata } from "next";
import { PackagePlus } from "lucide-react";
import { ProductForm } from "@/components/store-manager/products/product-form";

export const metadata: Metadata = {
  title: "Add Product — GreenBasket",
};

export default function StoreManagerAddProductPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20">
          <PackagePlus className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-charcoal">
            Add a new product
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Fill in the details below to add a product to your store.
          </p>
        </div>
      </div>

      <ProductForm />
    </div>
  );
}
