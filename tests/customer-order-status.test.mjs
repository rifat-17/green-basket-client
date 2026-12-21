import test from "node:test";
import assert from "node:assert/strict";

import {
  canVerifyOrderPayment,
  computeCustomerOverviewStats,
  getCustomerOrderStoreStatuses,
  hasCancelledStorePortion,
  isOrderCancellable,
  isOrderPayable,
  isPartiallyCancelledOrder,
} from "../src/lib/customer-orders.ts";

test("keeps payout actions available for eligible pending unpaid orders", () => {
  const order = {
    orderStatus: "PENDING",
    paymentStatus: "UNPAID",
    storeStatuses: [
      { storeId: "store-a", storeName: "Store A", status: "PENDING" },
    ],
    items: [
      {
        storeId: "store-a",
        storeName: "Store A",
        storeStatus: "PENDING",
      },
    ],
  };

  assert.equal(isOrderCancellable(order), true);
  assert.equal(hasCancelledStorePortion(order), false);
  assert.equal(isOrderPayable(order), true);
});

test("hides payment and keeps cancellation for partially cancelled mixed-store orders", () => {
  const order = {
    orderStatus: "PROCESSING",
    paymentStatus: "PAID",
    storeStatuses: [
      { storeId: "store-a", storeName: "Store A", status: "CANCELLED" },
      { storeId: "store-b", storeName: "Store B", status: "PROCESSING" },
    ],
    items: [
      { storeId: "store-a", storeName: "Store A", storeStatus: "CANCELLED" },
      { storeId: "store-b", storeName: "Store B", storeStatus: "PROCESSING" },
    ],
  };

  assert.equal(hasCancelledStorePortion(order), true);
  assert.equal(isOrderCancellable(order), false);
  assert.equal(isOrderPayable(order), false);

  const unpaidPartialOrder = {
    ...order,
    orderStatus: "PENDING",
    paymentStatus: "UNPAID",
  };
  assert.equal(isOrderCancellable(unpaidPartialOrder), true);
  assert.equal(isOrderPayable(unpaidPartialOrder), false);
});

test("disables payment when only one store status is cancelled on a pending order", () => {
  const order = {
    orderStatus: "PENDING",
    paymentStatus: "UNPAID",
    storeStatuses: [
      { storeId: "store-a", storeName: "Store A", status: "CANCELLED" },
      { storeId: "store-b", storeName: "Store B", status: "PENDING" },
    ],
    items: [],
  };

  assert.equal(isOrderCancellable(order), true);
  assert.equal(isOrderPayable(order), false);
});

test("derives legacy store statuses from order items when storeStatuses is missing", () => {
  const order = {
    orderStatus: "CONFIRMED",
    paymentStatus: "UNPAID",
    items: [
      { storeId: "store-a", storeName: "Store A", storeStatus: "CONFIRMED" },
      { storeId: "store-b", storeName: "Store B", storeStatus: "CANCELLED" },
    ],
  };

  assert.deepEqual(getCustomerOrderStoreStatuses(order), [
    { storeId: "store-a", storeName: "Store A", status: "CONFIRMED" },
    { storeId: "store-b", storeName: "Store B", status: "CANCELLED" },
  ]);
  assert.equal(hasCancelledStorePortion(order), true);
});

test("keeps fully cancelled orders non-payable and non-cancellable", () => {
  const order = {
    orderStatus: "CANCELLED",
    paymentStatus: "UNPAID",
    storeStatuses: [
      { storeId: "store-a", storeName: "Store A", status: "CANCELLED" },
    ],
    items: [],
  };

  assert.equal(hasCancelledStorePortion(order), true);
  assert.equal(isOrderCancellable(order), false);
  assert.equal(isOrderPayable(order), false);
  assert.equal(isPartiallyCancelledOrder(order), false);
});

test("identifies partially cancelled mixed-store orders and excludes them from completed stats", () => {
  const orders = [
    {
      orderStatus: "CONFIRMED",
      paymentStatus: "PAID",
      storeStatuses: [
        { storeId: "store-a", storeName: "Store A", status: "CANCELLED" },
        { storeId: "store-b", storeName: "Store B", status: "CONFIRMED" },
      ],
    },
    {
      orderStatus: "CONFIRMED",
      paymentStatus: "PAID",
      storeStatuses: [
        { storeId: "store-a", storeName: "Store A", status: "CONFIRMED" },
        { storeId: "store-b", storeName: "Store B", status: "CONFIRMED" },
      ],
    },
    {
      orderStatus: "PENDING",
      paymentStatus: "UNPAID",
      storeStatuses: [
        { storeId: "store-a", storeName: "Store A", status: "PENDING" },
      ],
    },
    {
      orderStatus: "CANCELLED",
      paymentStatus: "UNPAID",
      storeStatuses: [
        { storeId: "store-a", storeName: "Store A", status: "CANCELLED" },
      ],
    },
  ];

  assert.equal(isPartiallyCancelledOrder(orders[0]), true);
  assert.equal(isPartiallyCancelledOrder(orders[1]), false);
  assert.equal(isPartiallyCancelledOrder(orders[2]), false);
  assert.equal(isPartiallyCancelledOrder(orders[3]), false);

  assert.deepEqual(computeCustomerOverviewStats(orders), {
    total: 4,
    pending: 1,
    completed: 1,
    cancelled: 1,
  });
});

test("allows Verify Payment only for payable PENDING + UNPAID orders with a stripeSessionId", () => {
  assert.equal(
    canVerifyOrderPayment({
      orderStatus: "PENDING",
      paymentStatus: "UNPAID",
      stripeSessionId: "cs_test_123",
    }),
    true
  );

  assert.equal(
    canVerifyOrderPayment({
      orderStatus: "PENDING",
      paymentStatus: "UNPAID",
      stripeSessionId: null,
    }),
    false
  );

  assert.equal(
    canVerifyOrderPayment({
      orderStatus: "PENDING",
      paymentStatus: "UNPAID",
      stripeSessionId: "   ",
    }),
    false
  );

  assert.equal(
    canVerifyOrderPayment({
      orderStatus: "CONFIRMED",
      paymentStatus: "PAID",
      stripeSessionId: "cs_test_123",
    }),
    false
  );

  assert.equal(
    canVerifyOrderPayment({
      orderStatus: "PENDING",
      paymentStatus: "UNPAID",
      stripeSessionId: "cs_test_123",
      storeStatuses: [
        { storeId: "store-a", storeName: "Store A", status: "CANCELLED" },
        { storeId: "store-b", storeName: "Store B", status: "PENDING" },
      ],
    }),
    false
  );
});
