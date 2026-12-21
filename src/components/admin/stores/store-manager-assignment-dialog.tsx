"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  AlertCircle,
  AlertTriangle,
  Loader2,
  UserCheck,
  UserMinus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  getAdminStoreManagers,
  type AdminStoreManager,
} from "@/services/admin/store-managers/store-managers";
import {
  assignAdminStoreManager,
  type AdminStore,
} from "@/services/admin/stores/stores";

export type StoreManagerDialogMode = "assign" | "unassign";

export interface StoreManagerAssignmentDialogProps {
  store: AdminStore;
  stores: AdminStore[];
  mode: StoreManagerDialogMode;
  onClose: () => void;
  onSuccess: () => void;
}

export function StoreManagerAssignmentDialog({
  store,
  stores,
  mode,
  onClose,
  onSuccess,
}: StoreManagerAssignmentDialogProps) {
  const [activeManagers, setActiveManagers] = useState<AdminStoreManager[]>([]);
  const [isLoadingManagers, setIsLoadingManagers] = useState(
    mode === "assign"
  );
  const [managersError, setManagersError] = useState<string | null>(null);
  const [selectedManagerId, setSelectedManagerId] = useState<string>(
    store.managerId ?? ""
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (mode !== "assign") {
      return;
    }

    const controller = new AbortController();

    async function loadManagers() {
      setIsLoadingManagers(true);
      setManagersError(null);

      try {
        const list = await getAdminStoreManagers({ signal: controller.signal });

        if (!controller.signal.aborted) {
          const onlyActive = (Array.isArray(list) ? list : []).filter(
            (manager) => manager.isActive
          );
          setActiveManagers(onlyActive);
        }
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof DOMException && error.name === "AbortError")
        ) {
          return;
        }

        setManagersError(
          error instanceof Error && error.message
            ? error.message
            : "Unable to load active store managers."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingManagers(false);
        }
      }
    }

    void loadManagers();

    return () => controller.abort();
  }, [mode]);

  const storeName = store.name?.trim() || "this store";
  const assignedManagerStoreMap = new Map<string, string>();
  for (const item of stores) {
    if (item.id !== store.id && item.managerId) {
      assignedManagerStoreMap.set(
        item.managerId,
        item.name?.trim() || "another store"
      );
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (mode === "assign" && !selectedManagerId) {
      toast.error("Please select an active store manager.");
      return;
    }

    setIsSubmitting(true);

    try {
      const targetManagerId = mode === "unassign" ? null : selectedManagerId;
      await assignAdminStoreManager(store.id, targetManagerId);

      toast.success(
        mode === "unassign"
          ? `Manager unassigned from ${storeName}.`
          : `Store manager updated for ${storeName}.`
      );
      onSuccess();
    } catch (error) {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : "Unable to update store manager assignment."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog.Root
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSubmitting) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-charcoal/45 backdrop-blur-sm transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <Dialog.Popup className="w-full max-w-md rounded-3xl border border-border/80 bg-card p-5 shadow-2xl shadow-forest/15 outline-none transition-all duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                    mode === "unassign"
                      ? "bg-destructive/10 text-destructive"
                      : "bg-lime/25 text-forest"
                  )}
                >
                  {mode === "unassign" ? (
                    <UserMinus className="size-5" aria-hidden="true" />
                  ) : (
                    <UserCheck className="size-5" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <Dialog.Title className="text-xl font-bold tracking-tight text-charcoal">
                    {mode === "unassign"
                      ? "Unassign Store Manager"
                      : store.managerId
                        ? "Change Store Manager"
                        : "Assign Store Manager"}
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                    {storeName}
                  </Dialog.Description>
                </div>
              </div>

              <Dialog.Close
                disabled={isSubmitting}
                aria-label="Close store manager dialog"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-charcoal focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
              >
                <X className="size-4.5" aria-hidden="true" />
              </Dialog.Close>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              {mode === "unassign" ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3.5 text-sm text-destructive"
                >
                  <AlertTriangle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="font-semibold text-charcoal">
                      Remove{" "}
                      <span className="font-bold">
                        {store.manager?.name?.trim() ||
                          store.manager?.email?.trim() ||
                          "current manager"}
                      </span>{" "}
                      from {storeName}?
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      This store will become unassigned until you assign another
                      active store manager.
                    </p>
                  </div>
                </div>
              ) : isLoadingManagers ? (
                <div className="space-y-2 py-2">
                  <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                  <div className="h-11 w-full animate-pulse rounded-xl bg-muted" />
                </div>
              ) : managersError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3.5 text-sm text-destructive"
                >
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <p>{managersError}</p>
                </div>
              ) : activeManagers.length === 0 ? (
                <div className="rounded-2xl border border-border/80 bg-muted/30 px-4 py-3.5 text-sm text-muted-foreground">
                  No active store managers are available to assign.
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="store-manager-select"
                    className="mb-1.5 block text-sm font-semibold text-charcoal"
                  >
                    Active Store Manager
                  </label>
                  <select
                    id="store-manager-select"
                    value={selectedManagerId}
                    onChange={(e) => setSelectedManagerId(e.target.value)}
                    disabled={isSubmitting}
                    className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">Select an active manager...</option>
                    {activeManagers.map((manager) => {
                      const assignedElsewhere = assignedManagerStoreMap.get(
                        manager.id
                      );
                      const label =
                        manager.name?.trim() ||
                        manager.email?.trim() ||
                        manager.id;

                      return (
                        <option
                          key={manager.id}
                          value={manager.id}
                          disabled={Boolean(assignedElsewhere)}
                        >
                          {label}
                          {manager.email ? ` (${manager.email})` : ""}
                          {assignedElsewhere
                            ? ` — Assigned to ${assignedElsewhere}`
                            : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="h-10 rounded-full px-5 font-semibold"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant={mode === "unassign" ? "destructive" : "default"}
                  disabled={
                    isSubmitting ||
                    (mode === "assign" &&
                      (isLoadingManagers ||
                        Boolean(managersError) ||
                        activeManagers.length === 0 ||
                        !selectedManagerId))
                  }
                  className={cn(
                    "h-10 gap-2 rounded-full px-5 font-semibold",
                    mode === "assign" &&
                      "bg-forest text-cream hover:bg-forest/90"
                  )}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Saving...
                    </>
                  ) : mode === "unassign" ? (
                    "Unassign Manager"
                  ) : store.managerId ? (
                    "Update Manager"
                  ) : (
                    "Assign Manager"
                  )}
                </Button>
              </div>
            </form>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
