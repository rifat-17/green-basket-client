import test from "node:test";
import assert from "node:assert/strict";

import {
  canStoreManagerCancelOrder,
  getStoreOrderPaymentMethodLabel,
  getStoreOrderPaymentStatusLabel,
  isStoreOrderCashOnDelivery,
} from "../src/lib/store-manager-orders.ts";

test("allows Store Manager cancellation only when paymentStatus is PAID", () => {
  assert.equal(canStoreManagerCancelOrder("PAID"), true);
  assert.equal(canStoreManagerCancelOrder("UNPAID"), false);
  assert.equal(canStoreManagerCancelOrder("FAILED"), false);
  assert.equal(canStoreManagerCancelOrder(null), false);
  assert.equal(canStoreManagerCancelOrder(undefined), false);
});

test("allows cancellation of unpaid COD orders only", () => {
  assert.equal(canStoreManagerCancelOrder("UNPAID", "CASH_ON_DELIVERY"), true);
  assert.equal(canStoreManagerCancelOrder("PAID", "CASH_ON_DELIVERY"), false);
  assert.equal(canStoreManagerCancelOrder("FAILED", "CASH_ON_DELIVERY"), false);
  assert.equal(canStoreManagerCancelOrder(null, "CASH_ON_DELIVERY"), false);
  assert.equal(
    canStoreManagerCancelOrder(undefined, "CASH_ON_DELIVERY"),
    false
  );
});

test("preserves Stripe and legacy cancellation rules", () => {
  assert.equal(canStoreManagerCancelOrder("PAID", "STRIPE"), true);
  assert.equal(canStoreManagerCancelOrder("UNPAID", "STRIPE"), false);
  assert.equal(canStoreManagerCancelOrder("PAID", null), true);
  assert.equal(canStoreManagerCancelOrder("UNPAID", null), false);
  assert.equal(canStoreManagerCancelOrder("PAID", undefined), true);
  assert.equal(canStoreManagerCancelOrder("UNPAID", undefined), false);
});

test("identifies COD store orders only for explicit CASH_ON_DELIVERY", () => {
  assert.equal(isStoreOrderCashOnDelivery({ paymentMethod: "CASH_ON_DELIVERY" }), true);
  assert.equal(isStoreOrderCashOnDelivery({ paymentMethod: "STRIPE" }), false);
  assert.equal(isStoreOrderCashOnDelivery({ paymentMethod: null }), false);
  assert.equal(isStoreOrderCashOnDelivery({ paymentMethod: undefined }), false);
  assert.equal(isStoreOrderCashOnDelivery({}), false);
});

test("returns payment method labels and treats missing paymentMethod as Stripe", () => {
  assert.equal(
    getStoreOrderPaymentMethodLabel({ paymentMethod: "CASH_ON_DELIVERY" }),
    "Cash on Delivery"
  );
  assert.equal(
    getStoreOrderPaymentMethodLabel({ paymentMethod: "STRIPE" }),
    "Stripe Card"
  );
  assert.equal(
    getStoreOrderPaymentMethodLabel({ paymentMethod: null }),
    "Stripe Card"
  );
  assert.equal(getStoreOrderPaymentMethodLabel({}), "Stripe Card");
});

test("returns COD-aware payment status labels and preserves other labels", () => {
  assert.equal(
    getStoreOrderPaymentStatusLabel({
      paymentStatus: "UNPAID",
      paymentMethod: "CASH_ON_DELIVERY",
    }),
    "Payment due on delivery"
  );
  assert.equal(
    getStoreOrderPaymentStatusLabel({
      paymentStatus: "PAID",
      paymentMethod: "CASH_ON_DELIVERY",
    }),
    "Paid"
  );
  assert.equal(
    getStoreOrderPaymentStatusLabel({
      paymentStatus: "PAID",
      paymentMethod: "STRIPE",
    }),
    "Paid"
  );
  assert.equal(
    getStoreOrderPaymentStatusLabel({
      paymentStatus: "UNPAID",
      paymentMethod: "STRIPE",
    }),
    "Unpaid"
  );
  assert.equal(
    getStoreOrderPaymentStatusLabel({ paymentStatus: "UNPAID" }),
    "Unpaid"
  );
  assert.equal(
    getStoreOrderPaymentStatusLabel({
      paymentStatus: "UNPAID",
      paymentMethod: null,
    }),
    "Unpaid"
  );
  assert.equal(
    getStoreOrderPaymentStatusLabel({ paymentStatus: "FAILED" }),
    "Failed"
  );
  assert.equal(
    getStoreOrderPaymentStatusLabel({ paymentStatus: null }),
    "Unknown"
  );
});
