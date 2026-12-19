"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { ProductErrorState } from "@/components/shop/product-states";
import { DeleteProductDialog } from "@/components/store-manager/products/delete-product-dialog";
import { EditProductDialog } from "@/components/store-manager/products/edit-product-dialog";
import { ProductTable } from "@/components/store-manager/products/product-table";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fetchMyProducts } from "@/services/store-manager/products/products";
import type {
  ProductsPagination,
  StoreProduct,
} from "@/types/store-manager/products/product";

const PRODUCTS_PER_PAGE = 8;

type FetchStatus = "loading" | "success" | "error";

function ProductsTableSkeleton() {
  return (
    <div
      aria-label="Loading your store products"
      aria-busy="true"
      className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm"
    >
      <div className="hidden border-b border-border/80 bg-cream/70 px-5 py-3.5 md:block">
        <div className="h-3.5 w-40 animate-pulse rounded-full bg-muted" />
      </div>
      <div className="divide-y divide-border/70">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex flex-col gap-3 p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="size-14 shrink-0 animate-pulse rounded-xl bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/2 animate-pulse rounded-md bg-muted" />
                <div className="h-3 w-1/4 animate-pulse rounded-md bg-muted" />
              </div>
              <div className="hidden h-8 w-28 animate-pulse rounded-full bg-muted sm:block" />
            </div>
            <div className="flex items-center justify-between gap-3 sm:hidden">
              <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
              <div className="flex gap-2">
                <div className="h-7 w-16 animate-pulse rounded-full bg-muted" />
                <div className="h-7 w-20 animate-pulse rounded-full bg-muted" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyProductsState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-lime/25 text-forest">
        <PackageOpen className="size-7" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-charcoal">
        No products in your store yet
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Start stocking your store by adding your first product with an image,
        category, price, and stock quantity.
      </p>
      <Link
        href="/dashboard/store-manager/add-product"
        className={cn(
          buttonVariants({ size: "lg" }),
          "mt-6 h-10 gap-2 rounded-full bg-forest px-6 font-semibold text-cream hover:bg-forest/90"
        )}
      >
        <Plus className="size-4" aria-hidden="true" />
        Add Your First Product
      </Link>
    </div>
  );
}

function ProductsPagination({
  pagination,
  onPageChange,
}: {
  pagination: ProductsPagination;
  onPageChange: (page: number) => void;
}) {
  const start = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const end = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3.5 shadow-sm sm:flex-row">
      <p className="text-sm text-muted-foreground">
        Showing{" "}
        <span className="font-semibold text-charcoal tabular-nums">
          {start}-{end}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-charcoal tabular-nums">
          {pagination.total}
        </span>{" "}
        products
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.max(1, pagination.page - 1))}
          disabled={!pagination.hasPreviousPage}
          aria-label="Previous page"
          className="h-9 gap-1 rounded-full border-forest/20 px-3 text-forest hover:border-forest/40 hover:bg-forest/5"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        <span className="px-1 text-sm font-medium text-charcoal whitespace-nowrap">
          Page <span className="font-bold">{pagination.page}</span> of{" "}
          <span className="font-bold">{pagination.totalPages}</span>
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(pagination.page + 1)}
          disabled={!pagination.hasNextPage}
          aria-label="Next page"
          className="h-9 gap-1 rounded-full border-forest/20 px-3 text-forest hover:border-forest/40 hover:bg-forest/5"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export function MyStoreProducts() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [pagination, setPagination] = useState<ProductsPagination | null>(
    null
  );
  const [status, setStatus] = useState<FetchStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [editingProduct, setEditingProduct] = useState<StoreProduct | null>(
    null
  );
  const [deletingProduct, setDeletingProduct] =
    useState<StoreProduct | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setStatus("loading");
      setErrorMessage(null);

      try {
        const data = await fetchMyProducts({
          page,
          limit: PRODUCTS_PER_PAGE,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setProducts(Array.isArray(data.products) ? data.products : []);
        setPagination(data.pagination);
        setStatus("success");
      } catch (error) {
        if (controller.signal.aborted) return;

        setErrorMessage(
          error instanceof Error && error.message
            ? error.message
            : "Unable to load your store products. Please try again."
        );
        setStatus("error");
      }
    }

    void loadProducts();

    return () => controller.abort();
  }, [page, reloadToken]);

  const handleRetry = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  const handlePageChange = useCallback((nextPage: number) => {
    setPage(nextPage);
  }, []);

  const handleEditProduct = useCallback((product: StoreProduct) => {
    setEditingProduct(product);
  }, []);

  const handleCloseEdit = useCallback(() => {
    setEditingProduct(null);
  }, []);

  const handleProductUpdated = useCallback((updatedProduct: StoreProduct) => {
    setEditingProduct(null);
    toast.success(`${updatedProduct.name} was updated successfully.`);
    setReloadToken((token) => token + 1);
  }, []);

  const handleDeleteProduct = useCallback((product: StoreProduct) => {
    setDeletingProduct(product);
  }, []);

  const handleCloseDelete = useCallback(() => {
    setDeletingProduct(null);
  }, []);

  const handleProductDeleted = useCallback(
    (deletedProduct: StoreProduct) => {
      const wasLastOnPage = products.length === 1 && page > 1;

      setDeletingProduct(null);
      toast.success(`${deletedProduct.name} was deleted successfully.`);

      if (wasLastOnPage) {
        setPage((current) => Math.max(1, current - 1));
      } else {
        setReloadToken((token) => token + 1);
      }
    },
    [page, products.length]
  );

  let content;

  if (status === "loading") {
    content = <ProductsTableSkeleton />;
  } else if (status === "error") {
    content = (
      <ProductErrorState
        message={
          errorMessage ??
          "We could not load your store products right now. Please try again."
        }
        onRetry={handleRetry}
      />
    );
  } else if (products.length === 0) {
    content = <EmptyProductsState />;
  } else {
    content = (
      <div className="space-y-5">
        <ProductTable
          products={products}
          onEditProduct={handleEditProduct}
          onDeleteProduct={handleDeleteProduct}
        />
        {pagination && (
          <ProductsPagination
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    );
  }

  return (
    <>
      {content}
      {editingProduct && (
        <EditProductDialog
          key={editingProduct._id}
          product={editingProduct}
          onClose={handleCloseEdit}
          onUpdated={handleProductUpdated}
        />
      )}
      {deletingProduct && (
        <DeleteProductDialog
          key={deletingProduct._id}
          product={deletingProduct}
          onClose={handleCloseDelete}
          onDeleted={handleProductDeleted}
        />
      )}
    </>
  );
}
