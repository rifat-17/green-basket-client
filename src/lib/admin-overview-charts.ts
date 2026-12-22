import type { AdminOverviewStats } from "@/services/admin/overview/overview";
import type { AdminTransaction } from "@/services/admin/transactions/transactions";

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DEFAULT_REVENUE_DAYS = 7;

export interface AdminOrderStatusItem {
  key: "PENDING" | "DELIVERED" | "OTHER";
  label: string;
  count: number;
  percentage: number;
  barClassName: string;
}

export interface AdminOrderStatusBreakdown {
  totalOrders: number;
  items: AdminOrderStatusItem[];
}

export interface AdminMarketplaceOverviewItem {
  key: string;
  label: string;
  count: number;
}

export interface AdminDailyRevenuePoint {
  date: string;
  revenue: number;
  transactions: number;
}

export interface AdminDailyRevenueSeries {
  points: AdminDailyRevenuePoint[];
  totalWindowRevenue: number;
  totalWindowTransactions: number;
  maxDailyRevenue: number;
}

function toSafeCount(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : 0;
}

function toSafeAmount(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function formatUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Derives order status distribution from AdminOverviewStats without hardcoded data.
 */
export function buildOrderStatusBreakdown(
  stats: AdminOverviewStats
): AdminOrderStatusBreakdown {
  const totalOrders = toSafeCount(stats.totalOrders);
  const pendingOrders = Math.min(toSafeCount(stats.pendingOrders), totalOrders);
  const remainingAfterPending = Math.max(0, totalOrders - pendingOrders);
  const deliveredOrders = Math.min(
    toSafeCount(stats.deliveredOrders),
    remainingAfterPending
  );
  const otherOrders = Math.max(0, totalOrders - pendingOrders - deliveredOrders);

  const toPercentage = (count: number) =>
    totalOrders > 0 ? Math.round((count / totalOrders) * 100) : 0;

  return {
    totalOrders,
    items: [
      {
        key: "PENDING",
        label: "Pending",
        count: pendingOrders,
        percentage: toPercentage(pendingOrders),
        barClassName: "bg-amber-500",
      },
      {
        key: "DELIVERED",
        label: "Delivered",
        count: deliveredOrders,
        percentage: toPercentage(deliveredOrders),
        barClassName: "bg-forest",
      },
      {
        key: "OTHER",
        label: "In Progress & Cancelled",
        count: otherOrders,
        percentage: toPercentage(otherOrders),
        barClassName: "bg-lime",
      },
    ],
  };
}

/**
 * Builds platform entity counts for the Orders & Marketplace Overview chart.
 */
export function buildMarketplaceOverviewItems(
  stats: AdminOverviewStats
): AdminMarketplaceOverviewItem[] {
  return [
    { key: "customers", label: "Customers", count: toSafeCount(stats.totalCustomers) },
    {
      key: "managers",
      label: "Managers",
      count: toSafeCount(stats.totalStoreManagers),
    },
    { key: "stores", label: "Stores", count: toSafeCount(stats.totalStores) },
    { key: "products", label: "Products", count: toSafeCount(stats.totalProducts) },
    { key: "orders", label: "Orders", count: toSafeCount(stats.totalOrders) },
  ];
}

/**
 * Aggregates succeeded transactions into a contiguous UTC daily revenue series.
 */
export function buildDailyRevenueSeries(
  transactions: AdminTransaction[],
  referenceDate: Date = new Date(),
  days: number = DEFAULT_REVENUE_DAYS
): AdminDailyRevenueSeries {
  const safeDays = Number.isInteger(days) && days > 0 ? days : DEFAULT_REVENUE_DAYS;
  const todayUtcMs = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );
  const windowStartMs = todayUtcMs - (safeDays - 1) * MS_PER_DAY;
  const dateKeys = Array.from({ length: safeDays }, (_, index) =>
    formatUtcDateKey(new Date(windowStartMs + index * MS_PER_DAY))
  );

  const dailyBuckets = new Map<string, { revenue: number; transactions: number }>(
    dateKeys.map((key) => [key, { revenue: 0, transactions: 0 }])
  );

  const safeTransactions = Array.isArray(transactions) ? transactions : [];

  for (const txn of safeTransactions) {
    const status = txn?.status ?? txn?.paymentStatus;
    if (status !== "SUCCEEDED") {
      continue;
    }

    const rawTimestamp = txn.paidAt || txn.createdAt;
    if (!rawTimestamp) {
      continue;
    }

    const parsedDate = new Date(rawTimestamp);
    if (Number.isNaN(parsedDate.getTime())) {
      continue;
    }

    const dateKey = formatUtcDateKey(parsedDate);
    const bucket = dailyBuckets.get(dateKey);
    if (!bucket) {
      continue;
    }

    bucket.revenue = roundCurrency(bucket.revenue + toSafeAmount(txn.amount));
    bucket.transactions += 1;
  }

  const points: AdminDailyRevenuePoint[] = dateKeys.map((date) => {
    const bucket = dailyBuckets.get(date) ?? { revenue: 0, transactions: 0 };
    return {
      date,
      revenue: bucket.revenue,
      transactions: bucket.transactions,
    };
  });

  const totalWindowRevenue = roundCurrency(
    points.reduce((sum, point) => sum + point.revenue, 0)
  );
  const totalWindowTransactions = points.reduce(
    (sum, point) => sum + point.transactions,
    0
  );
  const maxDailyRevenue = Math.max(
    ...points.map((point) => point.revenue),
    0
  );

  return {
    points,
    totalWindowRevenue,
    totalWindowTransactions,
    maxDailyRevenue,
  };
}
