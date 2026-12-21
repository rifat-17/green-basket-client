"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Plus, RefreshCw, Warehouse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateStoreDialog } from "@/components/admin/stores/create-store-dialog";
import {
  StoreManagerAssignmentDialog,
  type StoreManagerDialogMode,
} from "@/components/admin/stores/store-manager-assignment-dialog";
import { StoresTable } from "@/components/admin/stores/stores-table";
import {
  getAdminStores,
  type AdminStore,
} from "@/services/admin/stores/stores";

type FetchStatus = "loading" | "success" | "error";

function StoresLoadingSkeleton() {
  return (
    <div
      aria-label="Loading stores"
      aria-busy="true"
      className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm"
    >
      <div className="divide-y divide-border/70">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div className="flex items-center gap-3">
              <div className="size-9 animate-pulse rounded-xl bg-muted" />
              <div className="space-y-2">
                <div className="h-4 w-40 animate-pulse rounded-md bg-muted" />
                <div className="h-3.5 w-52 animate-pulse rounded-md bg-muted" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-8 w-28 animate-pulse rounded-full bg-muted" />
              <div className="h-8 w-20 animate-pulse rounded-full bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StoresErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-3xl border border-destructive/25 bg-card/70 px-6 py-16 text-center"
    >
      <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertCircle className="size-8" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-xl font-bold text-charcoal">
        Unable to load stores
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      <Button
        type="button"
        size="lg"
        onClick={onRetry}
        className="mt-6 h-11 gap-2 rounded-full bg-forest px-6 font-semibold text-cream shadow-sm hover:bg-forest/90"
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        Try Again
      </Button>
    </div>
  );
}

function StoresEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-border/80 bg-card/70 px-6 py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-lime/25 text-forest">
        <Warehouse className="size-8" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-xl font-bold text-charcoal">No stores found</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Stores registered on GreenBasket will appear here for manager
        assignment.
      </p>
    </div>
  );
}

export default function AdminStoresPage() {
  const [stores, setStores] = useState<AdminStore[]>([]);
  const [status, setStatus] = useState<FetchStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [dialogState, setDialogState] = useState<{
    store: AdminStore;
    mode: StoreManagerDialogMode;
  } | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStores() {
      setStatus("loading");
      setErrorMessage(null);

      try {
        const data = await getAdminStores({ signal: controller.signal });

        if (!controller.signal.aborted) {
          setStores(Array.isArray(data) ? data : []);
          setStatus("success");
        }
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof DOMException && error.name === "AbortError")
        ) {
          return;
        }

        setErrorMessage(
          error instanceof Error && error.message
            ? error.message
            : "Unable to load stores. Please try again."
        );
        setStatus("error");
      }
    }

    void loadStores();

    return () => controller.abort();
  }, [reloadToken]);

  const handleRetry = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  const handleOpenDialog = useCallback(
    (store: AdminStore, mode: StoreManagerDialogMode) => {
      setDialogState({ store, mode });
    },
    []
  );

  const handleDialogSuccess = useCallback(() => {
    setDialogState(null);
    setReloadToken((token) => token + 1);
  }, []);

  const handleCreateSuccess = useCallback(() => {
    setIsCreateDialogOpen(false);
    setReloadToken((token) => token + 1);
  }, []);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20">
            <Warehouse className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-charcoal">
              Manage Stores
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              View marketplace stores and assign, change, or unassign active
              store managers.
            </p>
          </div>
        </div>

        <Button
          type="button"
          onClick={() => setIsCreateDialogOpen(true)}
          className="h-10 shrink-0 gap-2 self-start rounded-full bg-forest px-5 font-semibold text-cream shadow-sm hover:bg-forest/90 sm:self-auto"
        >
          <Plus className="size-4" aria-hidden="true" />
          Create Store
        </Button>
      </div>

      {status === "loading" ? (
        <StoresLoadingSkeleton />
      ) : status === "error" ? (
        <StoresErrorState
          message={errorMessage ?? "Unable to load stores. Please try again."}
          onRetry={handleRetry}
        />
      ) : stores.length === 0 ? (
        <StoresEmptyState />
      ) : (
        <StoresTable stores={stores} onOpenDialog={handleOpenDialog} />
      )}

      {dialogState && (
        <StoreManagerAssignmentDialog
          store={dialogState.store}
          stores={stores}
          mode={dialogState.mode}
          onClose={() => setDialogState(null)}
          onSuccess={handleDialogSuccess}
        />
      )}

      {isCreateDialogOpen && (
        <CreateStoreDialog
          onClose={() => setIsCreateDialogOpen(false)}
          onSuccess={handleCreateSuccess}
        />
      )}
    </div>
  );
}
