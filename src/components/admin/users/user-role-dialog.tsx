"use client";

import { useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  AlertTriangle,
  ChevronDown,
  Loader2,
  ShieldCheck,
  UserCog,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ADMIN_USER_ROLES,
  type AdminUser,
  type AdminUserRole,
} from "@/services/admin/users/users";

const ROLE_LABELS: Record<AdminUserRole, string> = {
  CUSTOMER: "Customer",
  STORE_MANAGER: "Store Manager",
  ADMIN: "Admin",
};

const ROLE_DESCRIPTIONS: Record<AdminUserRole, string> = {
  CUSTOMER: "Can shop, manage their cart, and place orders.",
  STORE_MANAGER: "Can manage their assigned store products and orders.",
  ADMIN: "Can manage users, store managers, stores, and transactions.",
};

export interface UserRoleDialogProps {
  user: AdminUser;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (user: AdminUser, role: AdminUserRole) => void;
}

export function UserRoleDialog({
  user,
  isSubmitting,
  onClose,
  onConfirm,
}: UserRoleDialogProps) {
  const [selectedRole, setSelectedRole] = useState<AdminUserRole>(user.role);
  const hasChanges = selectedRole !== user.role;
  const displayName =
    user.name?.trim() || user.email?.trim() || "this user";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !hasChanges) return;
    onConfirm(user, selectedRole);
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
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-lime/25 text-forest">
                  <UserCog className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <Dialog.Title className="text-xl font-bold tracking-tight text-charcoal">
                    Change User Role
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                    Update platform permissions for this account.
                  </Dialog.Description>
                </div>
              </div>

              <Dialog.Close
                disabled={isSubmitting}
                aria-label="Close role change dialog"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-charcoal focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
              >
                <X className="size-4.5" aria-hidden="true" />
              </Dialog.Close>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div className="rounded-2xl border border-border/80 bg-cream/60 px-4 py-3.5">
                <p className="text-sm font-semibold text-charcoal">
                  {displayName}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {user.email?.trim() || "No email on file"}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  Current role:{" "}
                  <span className="font-semibold text-charcoal">
                    {ROLE_LABELS[user.role] ?? user.role}
                  </span>
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="admin-user-role-select"
                  className="block text-sm font-semibold text-charcoal"
                >
                  New role
                </label>
                <div className="relative">
                  <select
                    id="admin-user-role-select"
                    name="role"
                    value={selectedRole}
                    disabled={isSubmitting}
                    onChange={(event) =>
                      setSelectedRole(event.target.value as AdminUserRole)
                    }
                    className="h-11 w-full appearance-none rounded-full border border-forest/15 bg-card pr-10 pl-4 text-sm text-charcoal shadow-xs transition-colors hover:border-forest/25 focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {ADMIN_USER_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {ROLE_LABELS[role]}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-forest"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {ROLE_DESCRIPTIONS[selectedRole]}
                </p>
              </div>

              {hasChanges && (
                <div
                  role="alert"
                  className={cn(
                    "flex items-start gap-2.5 rounded-2xl border px-4 py-3.5 text-sm",
                    selectedRole === "ADMIN"
                      ? "border-destructive/25 bg-destructive/5 text-destructive"
                      : "border-forest/20 bg-lime/15 text-forest"
                  )}
                >
                  <AlertTriangle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="font-semibold text-charcoal">
                      Change role from{" "}
                      <span className="font-bold">
                        {ROLE_LABELS[user.role] ?? user.role}
                      </span>{" "}
                      to{" "}
                      <span className="font-bold">
                        {ROLE_LABELS[selectedRole]}
                      </span>
                      ?
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {selectedRole === "ADMIN"
                        ? "This grants full administrative access to the GreenBasket dashboard and APIs."
                        : "The new permissions take effect immediately on the user's next request."}
                    </p>
                  </div>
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
                  disabled={isSubmitting || !hasChanges}
                  className="h-10 gap-2 rounded-full bg-forest px-5 font-semibold text-cream hover:bg-forest/90"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Updating...
                    </>
                  ) : (
                    "Save Role"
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
