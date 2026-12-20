import Image from "next/image";
import {
  CheckCircle2,
  PackageOpen,
  Pencil,
  Trash2,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatPrice, isValidImageSrc } from "@/types/product";
import type { StoreProduct } from "@/types/store-manager/products/product";

function hasDiscountedPrice(product: StoreProduct): boolean {
  return (
    typeof product.discountedPrice === "number" &&
    product.discountedPrice > 0 &&
    product.discountedPrice < product.price
  );
}

function ProductPrice({ product }: { product: StoreProduct }) {
  const discounted = hasDiscountedPrice(product);

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span
        className={cn(
          "font-bold tabular-nums",
          discounted ? "text-forest" : "text-charcoal"
        )}
      >
        {formatPrice(discounted ? product.discountedPrice! : product.price)}
      </span>
      {discounted && (
        <span className="text-xs text-muted-foreground line-through tabular-nums">
          {formatPrice(product.price)}
        </span>
      )}
    </div>
  );
}

function AvailabilityBadge({ available }: { available: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        available ? "bg-lime/25 text-forest" : "bg-muted text-muted-foreground"
      )}
    >
      {available ? (
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
      ) : (
        <XCircle className="size-3.5" aria-hidden="true" />
      )}
      {available ? "In Stock" : "Out of Stock"}
    </span>
  );
}

function ProductActions({
  product,
  onEdit,
  onDelete,
}: {
  product: StoreProduct;
  onEdit: (product: StoreProduct) => void;
  onDelete: (product: StoreProduct) => void;
}) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onEdit(product)}
        aria-label={`Edit ${product.name}`}
        className="rounded-full border-forest/20 text-forest hover:border-forest/40 hover:bg-forest/5"
      >
        <Pencil className="size-3.5" aria-hidden="true" />
        Edit
      </Button>
      <Button
        type="button"
        variant="destructive"
        size="sm"
        onClick={() => onDelete(product)}
        aria-label={`Delete ${product.name}`}
        className="rounded-full"
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
        Delete
      </Button>
    </div>
  );
}

function CategoryBadge({ category }: { category: string }) {
  return (
    <span className="inline-flex max-w-full truncate rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
      {category}
    </span>
  );
}

export interface ProductTableProps {
  products: StoreProduct[];
  onEditProduct: (product: StoreProduct) => void;
  onDeleteProduct: (product: StoreProduct) => void;
}

export function ProductTable({
  products,
  onEditProduct,
  onDeleteProduct,
}: ProductTableProps) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border/80 bg-cream/70 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-5 py-3.5">
                  Product
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Category
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Price
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Stock
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Availability
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {products.map((product) => (
                <tr
                  key={product._id}
                  className="transition-colors hover:bg-cream/50"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted">
                        {isValidImageSrc(product.imageUrl) ? (
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center text-muted-foreground">
                            <PackageOpen className="size-5" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="line-clamp-2 font-semibold text-charcoal">
                          {product.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {product.unit}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <CategoryBadge category={product.categoryName} />
                  </td>
                  <td className="px-5 py-3.5">
                    <ProductPrice product={product} />
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-semibold text-charcoal tabular-nums">
                      {product.stockQuantity}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <AvailabilityBadge available={product.availability} />
                  </td>
                  <td className="px-5 py-3.5">
                    <ProductActions
                      product={product}
                      onEdit={onEditProduct}
                      onDelete={onDeleteProduct}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile cards */}
      <div className="space-y-4 md:hidden">
        {products.map((product) => (
          <article
            key={product._id}
            className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm"
          >
            <div className="flex gap-3">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted">
                {isValidImageSrc(product.imageUrl) ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-muted-foreground">
                    <PackageOpen className="size-7" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <CategoryBadge category={product.categoryName} />
                  <AvailabilityBadge available={product.availability} />
                </div>
                <h3 className="mt-2 line-clamp-2 text-base font-bold tracking-tight text-charcoal">
                  {product.name}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <ProductPrice product={product} />
                  <span className="text-xs text-muted-foreground">
                    / {product.unit}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 border-t border-border/70 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Stock quantity:{" "}
                <span className="font-bold text-charcoal tabular-nums">
                  {product.stockQuantity}
                </span>
              </span>
              <ProductActions
                product={product}
                onEdit={onEditProduct}
                onDelete={onDeleteProduct}
              />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
