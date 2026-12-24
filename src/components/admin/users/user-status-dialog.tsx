"use client";

import type { FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldOff,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AdminUser } from "@/services/admin/users/users";

export interface UserStatusDialogProps {
  user: AdminUser;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (user: AdminUser, nextIsActive: boolean) => void;
}

export function UserStatusDialog({
  user,
  isSubmitting,
  onClose,
  onConfirm,
}: UserStatusDialogProps) {
  const nextIsActive = !user.isActive;
  const displayName =
    user.name?.trim() || user.email?.trim() || "this user";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    onConfirm(user, nextIsActive);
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
                    nextIsActive
                      ? "bg-lime/25 text-forest"
                      : "bg-destructive/10 text-destructive"
                  )}
                >
                  {nextIsActive ? (
                    <CheckCircle2 className="size-5" aria-hidden="true" />
                  ) : (
                    <ShieldOff className="size-5" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <Dialog.Title className="text-xl font-bold tracking-tight text-charcoal">
                    {nextIsActive ? "Unblock User" : "Block User"}
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                    Confirm account status change before applying.
                  </Dialog.Description>
                </div>
              </div>

              <Dialog.Close
                disabled={isSubmitting}
                aria-label="Close status confirmation dialog"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-charcoal focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
              >
                <X className="size-4.5" aria-hidden="true" />
              </Dialog.Close>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div
                role="alert"
                className={cn(
                  "flex items-start gap-2.5 rounded-2xl border px-4 py-3.5 text-sm",
                  nextIsActive
                    ? "border-forest/20 bg-lime/15 text-forest"
                    : "border-destructive/25 bg-destructive/5 text-destructive"
                )}
              >
                <AlertTriangle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-semibold text-charcoal">
                    {nextIsActive ? "Unblock" : "Block"}{" "}
                    <span className="font-bold">&ldquo;{displayName}&rdquo;</span>?
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {nextIsActive
                      ? "This user will regain access to their dashboard and authenticated API endpoints."
                      : "This user will immediately lose access to the dashboard and all authenticated API endpoints until unblocked."}
                  </p>
                </div>
              </div>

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
                  variant={nextIsActive ? "default" : "destructive"}
                  disabled={isSubmitting}
                  className={cn(
                    "h-10 gap-2 rounded-full px-5 font-semibold",
                    nextIsActive &&
                      "bg-forest text-cream hover:bg-forest/90"
                  )}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Updating...
                    </>
                  ) : nextIsActive ? (
                    "Unblock Account"
                  ) : (
                    "Block Account"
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
