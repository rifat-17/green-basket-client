"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, RefreshCw, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StoreManagerStatusDialog } from "@/components/admin/store-managers/store-manager-status-dialog";
import { StoreManagersTable } from "@/components/admin/store-managers/store-managers-table";
import {
  getAdminStoreManagers,
  updateAdminStoreManagerStatus,
  type AdminStoreManager,
} from "@/services/admin/store-managers/store-managers";

type FetchStatus = "loading" | "success" | "error";

function StoreManagersLoadingSkeleton() {
  return (
    <div
      aria-label="Loading store managers"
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
              <div className="size-9 animate-pulse rounded-full bg-muted" />
              <div className="space-y-2">
                <div className="h-4 w-36 animate-pulse rounded-md bg-muted" />
                <div className="h-3.5 w-48 animate-pulse rounded-md bg-muted" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
              <div className="h-8 w-24 animate-pulse rounded-full bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StoreManagersErrorState({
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
        Unable to load store managers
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

function StoreManagersEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-border/80 bg-card/70 px-6 py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-lime/25 text-forest">
        <Users className="size-8" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-xl font-bold text-charcoal">
        No store managers found
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Store manager accounts will appear here once they register on
        GreenBasket.
      </p>
    </div>
  );
}

export default function AdminStoreManagersPage() {
  const [managers, setManagers] = useState<AdminStoreManager[]>([]);
  const [status, setStatus] = useState<FetchStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [selectedManager, setSelectedManager] =
    useState<AdminStoreManager | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadManagers() {
      setStatus("loading");
      setErrorMessage(null);

      try {
        const data = await getAdminStoreManagers({ signal: controller.signal });

        if (!controller.signal.aborted) {
          setManagers(Array.isArray(data) ? data : []);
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
            : "Unable to load store managers. Please try again."
        );
        setStatus("error");
      }
    }

    void loadManagers();

    return () => controller.abort();
  }, [reloadToken]);

  const handleRetry = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  const handleConfirmToggleStatus = useCallback(
    async (manager: AdminStoreManager, nextIsActive: boolean) => {
      if (updatingId) return;
      setUpdatingId(manager.id);

      try {
        await updateAdminStoreManagerStatus(manager.id, nextIsActive);
        const label = manager.name?.trim() || manager.email?.trim() || "Manager";
        toast.success(
          `${label} has been ${nextIsActive ? "activated" : "deactivated"}.`
        );
        setSelectedManager(null);
        setReloadToken((token) => token + 1);
      } catch (error) {
        toast.error(
          error instanceof Error && error.message
            ? error.message
            : "Unable to update store manager status. Please try again."
        );
      } finally {
        setUpdatingId(null);
      }
    },
    [updatingId]
  );

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20">
          <Users className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-charcoal">
            Store Managers
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review registered store managers and activate or deactivate their
            account access.
          </p>
        </div>
      </div>

      {status === "loading" ? (
        <StoreManagersLoadingSkeleton />
      ) : status === "error" ? (
        <StoreManagersErrorState
          message={
            errorMessage ?? "Unable to load store managers. Please try again."
          }
          onRetry={handleRetry}
        />
      ) : managers.length === 0 ? (
        <StoreManagersEmptyState />
      ) : (
        <StoreManagersTable
          managers={managers}
          updatingId={updatingId}
          onRequestToggleStatus={setSelectedManager}
        />
      )}

      {selectedManager && (
        <StoreManagerStatusDialog
          manager={selectedManager}
          isSubmitting={updatingId === selectedManager.id}
          onClose={() => {
            if (!updatingId) {
              setSelectedManager(null);
            }
          }}
          onConfirm={handleConfirmToggleStatus}
        />
      )}
    </div>
  );
}
