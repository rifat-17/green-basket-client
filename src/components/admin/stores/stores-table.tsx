import {
  CheckCircle2,
  Mail,
  Phone,
  UserCheck,
  UserMinus,
  UserRound,
  Warehouse,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AdminStore } from "@/services/admin/stores/stores";
import type { StoreManagerDialogMode } from "@/components/admin/stores/store-manager-assignment-dialog";

export interface StoresTableProps {
  stores: AdminStore[];
  onOpenDialog: (store: AdminStore, mode: StoreManagerDialogMode) => void;
}

function StoreStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        isActive
          ? "bg-lime/25 text-forest"
          : "bg-muted text-muted-foreground"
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

function StoreActions({
  store,
  onOpenDialog,
}: {
  store: AdminStore;
  onOpenDialog: (store: AdminStore, mode: StoreManagerDialogMode) => void;
}) {
  const hasManager = Boolean(store.managerId);

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button
        type="button"
        size="sm"
        onClick={() => onOpenDialog(store, "assign")}
        className="gap-1.5 rounded-full bg-forest text-cream hover:bg-forest/90"
      >
        <UserCheck className="size-3.5" aria-hidden="true" />
        {hasManager ? "Change Manager" : "Assign Manager"}
      </Button>

      {hasManager && (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={() => onOpenDialog(store, "unassign")}
          className="gap-1.5 rounded-full"
        >
          <UserMinus className="size-3.5" aria-hidden="true" />
          Unassign
        </Button>
      )}
    </div>
  );
}

export function StoresTable({ stores, onOpenDialog }: StoresTableProps) {
  return (
    <div className="space-y-4">
      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm lg:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border/70 bg-muted/40 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <th className="px-5 py-3.5">Store</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Assigned Manager</th>
                <th className="px-5 py-3.5">Contact</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {stores.map((store) => (
                <tr
                  key={store.id}
                  className="transition-colors hover:bg-muted/25"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-lime/25 text-forest">
                        <Warehouse className="size-4" aria-hidden="true" />
                      </span>
                      <span className="font-semibold text-charcoal">
                        {store.name?.trim() || "Unnamed Store"}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <StoreStatusBadge isActive={store.isActive} />
                  </td>
                  <td className="px-5 py-4">
                    {store.manager ? (
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-charcoal">
                          <UserRound className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-charcoal">
                            {store.manager.name?.trim() || "Unnamed Manager"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {store.manager.email?.trim() || "—"}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                        Unassigned
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-xs text-muted-foreground tabular-nums">
                    {store.manager?.phone?.trim() || "—"}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <StoreActions store={store} onOpenDialog={onOpenDialog} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile / Tablet Card List */}
      <div className="grid gap-3 lg:hidden">
        {stores.map((store) => (
          <article
            key={store.id}
            className="rounded-3xl border border-border/80 bg-card p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime/25 text-forest">
                  <Warehouse className="size-4" aria-hidden="true" />
                </span>
                <p className="truncate font-semibold text-charcoal">
                  {store.name?.trim() || "Unnamed Store"}
                </p>
              </div>
              <StoreStatusBadge isActive={store.isActive} />
            </div>

            <div className="mt-3 border-t border-border/70 pt-3 text-xs">
              {store.manager ? (
                <div className="space-y-1">
                  <p className="font-semibold text-charcoal">
                    {store.manager.name?.trim() || "Unnamed Manager"}
                  </p>
                  <p className="flex items-center gap-1.5 text-muted-foreground">
                    <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {store.manager.email?.trim() || "—"}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 text-muted-foreground tabular-nums">
                    <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                    {store.manager.phone?.trim() || "No phone"}
                  </p>
                </div>
              ) : (
                <span className="inline-flex rounded-full bg-muted px-2.5 py-1 font-medium text-muted-foreground">
                  Unassigned
                </span>
              )}
            </div>

            <div className="mt-4 flex justify-end border-t border-border/70 pt-3">
              <StoreActions store={store} onOpenDialog={onOpenDialog} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
