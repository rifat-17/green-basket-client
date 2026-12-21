import test from "node:test";
import assert from "node:assert/strict";

import { canStoreManagerCancelOrder } from "../src/lib/store-manager-orders.ts";

test("allows Store Manager cancellation only when paymentStatus is PAID", () => {
  assert.equal(canStoreManagerCancelOrder("PAID"), true);
  assert.equal(canStoreManagerCancelOrder("UNPAID"), false);
  assert.equal(canStoreManagerCancelOrder("FAILED"), false);
  assert.equal(canStoreManagerCancelOrder(null), false);
  assert.equal(canStoreManagerCancelOrder(undefined), false);
});
