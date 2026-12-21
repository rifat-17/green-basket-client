import { apiGet } from "@/lib/api-client";

export const ADMIN_TRANSACTION_STATUSES = [
  "SUCCEEDED",
  "PENDING",
  "FAILED",
  "EXPIRED",
] as const;

export type AdminTransactionStatus =
  (typeof ADMIN_TRANSACTION_STATUSES)[number];

export type AdminTransactionFilter = "ALL" | AdminTransactionStatus;

export interface AdminTransaction {
  id: string;
  transactionId: string;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
  orderId: string | null;
  orderNumber: string | null;
  orderStatus: string | null;
  customerId: string | null;
  customerName: string | null;
  customerEmail: string | null;
  amount: number;
  currency: string;
  paymentStatus: AdminTransactionStatus;
  status: AdminTransactionStatus;
  paidAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AdminTransactionsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface AdminTransactionsResponse {
  transactions: AdminTransaction[];
  pagination: AdminTransactionsPagination;
}

export interface GetAdminTransactionsParams {
  status?: AdminTransactionFilter;
  page?: number;
  limit?: number;
  signal?: AbortSignal;
}

/**
 * Fetches paginated platform transactions for the Admin dashboard.
 */
export function getAdminTransactions({
  status = "ALL",
  page = 1,
  limit = 10,
  signal,
}: GetAdminTransactionsParams = {}): Promise<AdminTransactionsResponse> {
  const searchParams = new URLSearchParams();
  searchParams.set("page", String(page));
  searchParams.set("limit", String(limit));

  if (status !== "ALL") {
    searchParams.set("status", status);
  }

  return apiGet<AdminTransactionsResponse>(
    `/payments/admin/transactions?${searchParams.toString()}`,
    { signal }
  );
}
