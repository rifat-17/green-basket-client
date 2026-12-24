"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  UserCog,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { UserRoleDialog } from "@/components/admin/users/user-role-dialog";
import { UserStatusDialog } from "@/components/admin/users/user-status-dialog";
import { UsersTable } from "@/components/admin/users/users-table";
import { useSession } from "@/lib/auth-client";
import {
  getAdminUsers,
  updateAdminUserRole,
  updateAdminUserStatus,
  type AdminUser,
  type AdminUserRole,
  type AdminUsersPagination,
} from "@/services/admin/users/users";

type FetchStatus = "loading" | "success" | "error";

const PAGE_LIMIT = 10;

function UsersLoadingSkeleton() {
  return (
    <div
      aria-label="Loading users"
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
              <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
              <div className="h-8 w-28 animate-pulse rounded-full bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UsersErrorState({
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
        Unable to load users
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

function UsersEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-border/80 bg-card/70 px-6 py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-lime/25 text-forest">
        <Users className="size-8" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-xl font-bold text-charcoal">No users found</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Registered customers, store managers, and admins will appear here.
      </p>
    </div>
  );
}

function UsersPagination({
  pagination,
  onPageChange,
}: {
  pagination: AdminUsersPagination;
  onPageChange: (page: number) => void;
}) {
  const total = pagination.total ?? 0;
  const firstItem =
    total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const lastItem = Math.min(pagination.page * pagination.limit, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-sm sm:flex-row">
      <p className="text-xs font-medium text-muted-foreground">
        Showing{" "}
        <span className="font-semibold text-charcoal tabular-nums">
          {firstItem}-{lastItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-charcoal tabular-nums">
          {total}
        </span>{" "}
        users
      </p>

      {pagination.totalPages > 1 && (
        <nav
          aria-label="Users pagination"
          className="flex items-center gap-2"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(Math.max(1, pagination.page - 1))}
            disabled={!pagination.hasPreviousPage || pagination.page <= 1}
            className="gap-1 rounded-full"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </Button>
          <span className="rounded-full bg-secondary/60 px-3 py-1.5 text-xs font-medium text-charcoal whitespace-nowrap">
            Page{" "}
            <span className="font-bold text-forest tabular-nums">
              {pagination.page}
            </span>{" "}
            of{" "}
            <span className="font-bold text-forest tabular-nums">
              {pagination.totalPages}
            </span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(pagination.page + 1)}
            disabled={
              !pagination.hasNextPage ||
              pagination.page >= pagination.totalPages
            }
            className="gap-1 rounded-full"
          >
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </nav>
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id ?? null;

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] =
    useState<AdminUsersPagination | null>(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<FetchStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [roleTarget, setRoleTarget] = useState<AdminUser | null>(null);
  const [statusTarget, setStatusTarget] = useState<AdminUser | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadUsers() {
      setStatus("loading");
      setErrorMessage(null);

      try {
        const data = await getAdminUsers({
          page,
          limit: PAGE_LIMIT,
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setUsers(Array.isArray(data?.users) ? data.users : []);
          setPagination(data?.pagination ?? null);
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
            : "Unable to load users. Please try again."
        );
        setStatus("error");
      }
    }

    void loadUsers();

    return () => controller.abort();
  }, [page, reloadToken]);

  const handleRetry = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  const handlePageChange = useCallback((nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleRequestRoleChange = useCallback(
    (user: AdminUser) => {
      if (currentUserId && user.id === currentUserId) return;
      setRoleTarget(user);
    },
    [currentUserId]
  );

  const handleRequestToggleStatus = useCallback(
    (user: AdminUser) => {
      if (currentUserId && user.id === currentUserId && user.isActive) return;
      setStatusTarget(user);
    },
    [currentUserId]
  );

  const handleConfirmRoleChange = useCallback(
    async (user: AdminUser, role: AdminUserRole) => {
      if (updatingId) return;
      if (currentUserId && user.id === currentUserId) return;
      setUpdatingId(user.id);

      try {
        await updateAdminUserRole(user.id, role);
        const label =
          user.name?.trim() || user.email?.trim() || "User";
        toast.success(`${label}'s role has been updated.`);
        setRoleTarget(null);
        setReloadToken((token) => token + 1);
      } catch (error) {
        toast.error(
          error instanceof Error && error.message
            ? error.message
            : "Unable to update user role. Please try again."
        );
      } finally {
        setUpdatingId(null);
      }
    },
    [currentUserId, updatingId]
  );

  const handleConfirmToggleStatus = useCallback(
    async (user: AdminUser, nextIsActive: boolean) => {
      if (updatingId) return;
      if (
        currentUserId &&
        user.id === currentUserId &&
        !nextIsActive
      ) {
        return;
      }
      setUpdatingId(user.id);

      try {
        await updateAdminUserStatus(user.id, nextIsActive);
        const label =
          user.name?.trim() || user.email?.trim() || "User";
        toast.success(
          `${label} has been ${nextIsActive ? "unblocked" : "blocked"}.`
        );
        setStatusTarget(null);
        setReloadToken((token) => token + 1);
      } catch (error) {
        toast.error(
          error instanceof Error && error.message
            ? error.message
            : "Unable to update user status. Please try again."
        );
      } finally {
        setUpdatingId(null);
      }
    },
    [currentUserId, updatingId]
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-lime shadow-sm shadow-forest/20">
          <UserCog className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-charcoal">
            Users
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review all registered accounts, manage platform roles, and block or
            unblock access.
          </p>
        </div>
      </div>

      {status === "loading" ? (
        <UsersLoadingSkeleton />
      ) : status === "error" ? (
        <UsersErrorState
          message={errorMessage ?? "Unable to load users. Please try again."}
          onRetry={handleRetry}
        />
      ) : users.length === 0 ? (
        <UsersEmptyState />
      ) : (
        <>
          <UsersTable
            users={users}
            currentUserId={currentUserId}
            updatingId={updatingId}
            onRequestRoleChange={handleRequestRoleChange}
            onRequestToggleStatus={handleRequestToggleStatus}
          />
          {pagination && (
            <UsersPagination
              pagination={pagination}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}

      {roleTarget && (
        <UserRoleDialog
          user={roleTarget}
          isSubmitting={updatingId === roleTarget.id}
          onClose={() => {
            if (!updatingId) {
              setRoleTarget(null);
            }
          }}
          onConfirm={handleConfirmRoleChange}
        />
      )}

      {statusTarget && (
        <UserStatusDialog
          user={statusTarget}
          isSubmitting={updatingId === statusTarget.id}
          onClose={() => {
            if (!updatingId) {
              setStatusTarget(null);
            }
          }}
          onConfirm={handleConfirmToggleStatus}
        />
      )}
    </div>
  );
}
