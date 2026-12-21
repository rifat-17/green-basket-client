import {
  CheckCircle2,
  Mail,
  Phone,
  ShieldCheck,
  ShieldOff,
  UserRound,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AdminStoreManager } from "@/services/admin/store-managers/store-managers";

export interface StoreManagersTableProps {
  managers: AdminStoreManager[];
  updatingId: string | null;
  onRequestToggleStatus: (manager: AdminStoreManager) => void;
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
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}

function ManagerActionButton({
  manager,
  disabled,
  onClick,
}: {
  manager: AdminStoreManager;
  disabled: boolean;
  onClick: () => void;
}) {
  const displayName = manager.name?.trim() || manager.email?.trim() || "manager";

  if (manager.isActive) {
    return (
      <Button
        type="button"
        variant="destructive"
        size="sm"
        disabled={disabled}
        onClick={onClick}
        aria-label={`Deactivate ${displayName}`}
        className="gap-1.5 rounded-full"
      >
        <ShieldOff className="size-3.5" aria-hidden="true" />
        Deactivate
      </Button>
    );
  }

  return (
    <Button
      type="button"
      size="sm"
      disabled={disabled}
      onClick={onClick}
      aria-label={`Activate ${displayName}`}
      className="gap-1.5 rounded-full bg-forest text-cream hover:bg-forest/90"
    >
      <ShieldCheck className="size-3.5" aria-hidden="true" />
      Activate
    </Button>
  );
}

export function StoreManagersTable({
  managers,
  updatingId,
  onRequestToggleStatus,
}: StoreManagersTableProps) {
  return (
    <div className="space-y-4">
      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border/70 bg-muted/40 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <th className="px-5 py-3.5">Manager</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {managers.map((manager) => {
                const isUpdating = updatingId === manager.id;

                return (
                  <tr
                    key={manager.id}
                    className="transition-colors hover:bg-muted/25"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime/25 text-forest">
                          <UserRound className="size-4" aria-hidden="true" />
                        </span>
                        <span className="font-semibold text-charcoal">
                          {manager.name?.trim() || "Unnamed Manager"}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {manager.email?.trim() || "—"}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground tabular-nums">
                      {manager.phone?.trim() || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge isActive={manager.isActive} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <ManagerActionButton
                        manager={manager}
                        disabled={isUpdating || updatingId !== null}
                        onClick={() => onRequestToggleStatus(manager)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="grid gap-3 md:hidden">
        {managers.map((manager) => {
          const isUpdating = updatingId === manager.id;

          return (
            <article
              key={manager.id}
              className="rounded-3xl border border-border/80 bg-card p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-lime/25 text-forest">
                    <UserRound className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-charcoal">
                      {manager.name?.trim() || "Unnamed Manager"}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                      <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {manager.email?.trim() || "—"}
                      </span>
                    </p>
                  </div>
                </div>
                <StatusBadge isActive={manager.isActive} />
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                  <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                  {manager.phone?.trim() || "No phone"}
                </p>
                <ManagerActionButton
                  manager={manager}
                  disabled={isUpdating || updatingId !== null}
                  onClick={() => onRequestToggleStatus(manager)}
                />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
