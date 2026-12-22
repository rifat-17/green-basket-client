import test from "node:test";
import assert from "node:assert/strict";

import {
  buildDailyRevenueSeries,
  buildMarketplaceOverviewItems,
  buildOrderStatusBreakdown,
} from "../src/lib/admin-overview-charts.ts";

test("buildOrderStatusBreakdown computes counts and percentages from AdminOverviewStats", () => {
  const result = buildOrderStatusBreakdown({
    totalCustomers: 12,
    totalStoreManagers: 3,
    totalStores: 3,
    totalProducts: 40,
    totalOrders: 20,
    pendingOrders: 5,
    deliveredOrders: 11,
    totalRevenue: 640.5,
  });

  assert.equal(result.totalOrders, 20);
  assert.deepEqual(
    result.items.map((item) => ({
      key: item.key,
      count: item.count,
      percentage: item.percentage,
    })),
    [
      { key: "PENDING", count: 5, percentage: 25 },
      { key: "DELIVERED", count: 11, percentage: 55 },
      { key: "OTHER", count: 4, percentage: 20 },
    ]
  );
});

test("buildOrderStatusBreakdown handles zero orders and clamps inconsistent counts", () => {
  const empty = buildOrderStatusBreakdown({
    totalCustomers: 0,
    totalStoreManagers: 0,
    totalStores: 0,
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    totalRevenue: 0,
  });

  assert.equal(empty.totalOrders, 0);
  assert.ok(empty.items.every((item) => item.count === 0 && item.percentage === 0));

  const clamped = buildOrderStatusBreakdown({
    totalCustomers: 1,
    totalStoreManagers: 1,
    totalStores: 1,
    totalProducts: 1,
    totalOrders: 5,
    pendingOrders: 4,
    deliveredOrders: 3,
    totalRevenue: 100,
  });

  assert.equal(clamped.items[0].count, 4);
  assert.equal(clamped.items[1].count, 1);
  assert.equal(clamped.items[2].count, 0);
});

test("buildMarketplaceOverviewItems maps platform entity counts in order", () => {
  const items = buildMarketplaceOverviewItems({
    totalCustomers: 24,
    totalStoreManagers: 4,
    totalStores: 3,
    totalProducts: 58,
    totalOrders: 19,
    pendingOrders: 2,
    deliveredOrders: 15,
    totalRevenue: 920,
  });

  assert.deepEqual(items, [
    { key: "customers", label: "Customers", count: 24 },
    { key: "managers", label: "Managers", count: 4 },
    { key: "stores", label: "Stores", count: 3 },
    { key: "products", label: "Products", count: 58 },
    { key: "orders", label: "Orders", count: 19 },
  ]);
});

test("buildDailyRevenueSeries aggregates only SUCCEEDED transactions within 7-day UTC window", () => {
  const referenceDate = new Date("2026-12-22T12:00:00.000Z");
  const transactions = [
    {
      id: "1",
      transactionId: "t1",
      stripeSessionId: null,
      stripePaymentIntentId: null,
      orderId: "o1",
      orderNumber: "ORD-1",
      orderStatus: "DELIVERED",
      customerId: "c1",
      customerName: "Alice",
      customerEmail: "alice@example.com",
      amount: 45.25,
      currency: "usd",
      paymentStatus: "SUCCEEDED",
      status: "SUCCEEDED",
      paidAt: "2026-12-22T09:15:00.000Z",
      createdAt: "2026-12-22T09:10:00.000Z",
      updatedAt: null,
    },
    {
      id: "2",
      transactionId: "t2",
      stripeSessionId: null,
      stripePaymentIntentId: null,
      orderId: "o2",
      orderNumber: "ORD-2",
      orderStatus: "CONFIRMED",
      customerId: "c2",
      customerName: "Bob",
      customerEmail: "bob@example.com",
      amount: 14.75,
      currency: "usd",
      paymentStatus: "SUCCEEDED",
      status: "SUCCEEDED",
      paidAt: "2026-12-22T11:00:00.000Z",
      createdAt: "2026-12-22T10:55:00.000Z",
      updatedAt: null,
    },
    {
      id: "3",
      transactionId: "t3",
      stripeSessionId: null,
      stripePaymentIntentId: null,
      orderId: "o3",
      orderNumber: "ORD-3",
      orderStatus: "PENDING",
      customerId: "c3",
      customerName: "Cara",
      customerEmail: "cara@example.com",
      amount: 99,
      currency: "usd",
      paymentStatus: "PENDING",
      status: "PENDING",
      paidAt: null,
      createdAt: "2026-12-22T08:00:00.000Z",
      updatedAt: null,
    },
    {
      id: "4",
      transactionId: "t4",
      stripeSessionId: null,
      stripePaymentIntentId: null,
      orderId: "o4",
      orderNumber: "ORD-4",
      orderStatus: "DELIVERED",
      customerId: "c4",
      customerName: "Dan",
      customerEmail: "dan@example.com",
      amount: 30,
      currency: "usd",
      paymentStatus: "SUCCEEDED",
      status: "SUCCEEDED",
      paidAt: "2026-12-16T23:59:59.000Z",
      createdAt: "2026-12-16T23:50:00.000Z",
      updatedAt: null,
    },
    {
      id: "5",
      transactionId: "t5",
      stripeSessionId: null,
      stripePaymentIntentId: null,
      orderId: "o5",
      orderNumber: "ORD-5",
      orderStatus: "DELIVERED",
      customerId: "c5",
      customerName: "Eve",
      customerEmail: "eve@example.com",
      amount: 50,
      currency: "usd",
      paymentStatus: "SUCCEEDED",
      status: "SUCCEEDED",
      paidAt: "2026-12-10T10:00:00.000Z",
      createdAt: "2026-12-10T09:50:00.000Z",
      updatedAt: null,
    },
  ];

  const series = buildDailyRevenueSeries(transactions, referenceDate, 7);

  assert.equal(series.points.length, 7);
  assert.equal(series.points[0].date, "2026-12-16");
  assert.equal(series.points[0].revenue, 30);
  assert.equal(series.points[0].transactions, 1);

  assert.equal(series.points[6].date, "2026-12-22");
  assert.equal(series.points[6].revenue, 60);
  assert.equal(series.points[6].transactions, 2);

  assert.equal(series.totalWindowRevenue, 90);
  assert.equal(series.totalWindowTransactions, 3);
  assert.equal(series.maxDailyRevenue, 60);
});
