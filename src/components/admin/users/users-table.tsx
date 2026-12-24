import {
  CheckCircle2,
  Mail,
  ShieldCheck,
  ShieldOff,
  UserCog,
  UserRound,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  AdminUser,
  AdminUserRole,
} from "@/services/admin/users/users";

export interface UsersTableProps {
  users: AdminUser[];
  currentUserId: string | null;
  updatingId: string | null;
  onRequestRoleChange: (user: AdminUser) => void;
  onRequestToggleStatus: (user: AdminUser) => void;
}

export const ROLE_LABELS: Record<AdminUserRole, string> = {
  CUSTOMER: "Customer",
  STORE_MANAGER: "Store Manager",
  ADMIN: "Admin",
};

const ROLE_STYLES: Record<AdminUserRole, string> = {
  CUSTOMER: "bg-muted text-charcoal",
  STORE_MANAGER: "bg-lime/25 text-forest",
  ADMIN: "bg-forest/10 text-forest",
};

function RoleBadge({ role }: { role: AdminUserRole }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        ROLE_STYLES[role] ?? ROLE_STYLES.CUSTOMER
      )}
    >
      <ShieldCheck className="size-3.5" aria-hidden="true" />
      {ROLE_LABELS[role] ?? role}
    </span>
  );
}

function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        isActive
          ? "bg-lime/25 text-forest"
          : "bg-destructive/10 text-destructive"
      )}
    >
      {isActive ? (
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
      ) : (
        <XCircle className="size-3.5" aria-hidden="true" />
      )}
      {isActive ? "Active" : "Blocked"}
    </span>
  );
}

function UserActions({
  user,
  currentUserId,
  updatingId,
  onRequestRoleChange,
  onRequestToggleStatus,
}: {
  user: AdminUser;
  currentUserId: string | null;
  updatingId: string | null;
  onRequestRoleChange: (user: AdminUser) => void;
  onRequestToggleStatus: (user: AdminUser) => void;
}) {
  const isSelf = currentUserId !== null && user.id === currentUserId;
  const isBusy = updatingId !== null;
  const displayName = user.name?.trim() || user.email?.trim() || "this user";

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isBusy || isSelf}
        title={isSelf ? "You cannot change your own role" : undefined}
        onClick={() => onRequestRoleChange(user)}
        aria-label={`Change role for ${displayName}`}
        className="gap-1.5 rounded-full border-forest/20 text-forest hover:border-forest hover:bg-forest hover:text-cream"
      >
        <UserCog className="size-3.5" aria-hidden="true" />
        Change Role
      </Button>

      {user.isActive ? (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={isBusy || isSelf}
          title={isSelf ? "You cannot deactivate your own account" : undefined}
          onClick={() => onRequestToggleStatus(user)}
          aria-label={`Block ${displayName}`}
          className="gap-1.5 rounded-full"
        >
          <ShieldOff className="size-3.5" aria-hidden="true" />
          Block
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          disabled={isBusy}
          onClick={() => onRequestToggleStatus(user)}
          aria-label={`Unblock ${displayName}`}
          className="gap-1.5 rounded-full bg-forest text-cream hover:bg-forest/90"
        >
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          Unblock
        </Button>
      )}
    </div>
  );
}

export function UsersTable({
  users,
  currentUserId,
  updatingId,
  onRequestRoleChange,
  onRequestToggleStatus,
}: UsersTableProps) {
  return (
    <div className="space-y-4">
      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm lg:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border/70 bg-muted/40 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {users.map((user) => {
                const isSelf =
                  currentUserId !== null && user.id === currentUserId;
                const isUpdating = updatingId === user.id;

                return (
                  <tr
                    key={user.id}
                    className={cn(
                      "transition-colors hover:bg-muted/25",
                      isUpdating && "opacity-70"
                    )}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime/25 text-forest">
                          <UserRound className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-charcoal">
                              {user.name?.trim() || "Unnamed User"}
                            </span>
                            {isSelf && (
                              <span className="rounded-full bg-forest/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-forest uppercase">
                                You
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground lg:hidden">
                            <Mail
                              className="size-3 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {user.email?.trim() || "—"}
                            </span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {user.email?.trim() || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge isActive={user.isActive} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <UserActions
                        user={user}
                        currentUserId={currentUserId}
                        updatingId={updatingId}
                        onRequestRoleChange={onRequestRoleChange}
                        onRequestToggleStatus={onRequestToggleStatus}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile / Tablet Card List */}
      <div className="grid gap-3 lg:hidden">
        {users.map((user) => {
          const isSelf = currentUserId !== null && user.id === currentUserId;
          const isUpdating = updatingId === user.id;

          return (
            <article
              key={user.id}
              className={cn(
                "rounded-3xl border border-border/80 bg-card p-4 shadow-sm",
                isUpdating && "opacity-70"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-lime/25 text-forest">
                    <UserRound className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold text-charcoal">
                        {user.name?.trim() || "Unnamed User"}
                      </p>
                      {isSelf && (
                        <span className="rounded-full bg-forest/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-forest uppercase">
                          You
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                      <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {user.email?.trim() || "—"}
                      </span>
                    </p>
                  </div>
                </div>
                <StatusBadge isActive={user.isActive} />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
                <RoleBadge role={user.role} />
                <UserActions
                  user={user}
                  currentUserId={currentUserId}
                  updatingId={updatingId}
                  onRequestRoleChange={onRequestRoleChange}
                  onRequestToggleStatus={onRequestToggleStatus}
                />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
