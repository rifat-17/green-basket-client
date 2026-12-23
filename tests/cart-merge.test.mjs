import test from "node:test";
import assert from "node:assert/strict";

import {
  aggregateGuestCartItems,
  buildCartMergePlan,
  synchronizeGuestCart,
} from "../src/lib/cart-merge.ts";

function makeGuestItem(overrides = {}) {
  return {
    productId: "product-a",
    name: "Organic Apples",
    category: "Fruits",
    unit: "1 kg",
    price: 4,
    image: "/images/apple.jpg",
    imageAlt: "Organic Apples",
    quantity: 1,
    ...overrides,
  };
}

function makeServerItem(productId, overrides = {}) {
  return {
    productId,
    name: `Product ${productId}`,
    imageUrl: "/images/product.jpg",
    storeName: "GreenBasket Store",
    price: 4,
    discountedPrice: null,
    unit: "1 kg",
    quantity: 1,
    stockQuantity: 10,
    availability: true,
    subtotal: 4,
    isAvailable: true,
    unavailableReason: null,
    ...overrides,
  };
}

function makeCart(items = []) {
  return {
    items,
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
    totalPrice: items.reduce((sum, item) => sum + item.subtotal, 0),
    createdAt: null,
    updatedAt: null,
  };
}

test("merges guest items into the server cart after login and clears guest storage only after success", async () => {
  const serverItems = new Map([
    [
      "product-a",
      makeServerItem("product-a", { quantity: 1, stockQuantity: 10 }),
    ],
  ]);
  const addCalls = [];
  let synced = false;

  const result = await synchronizeGuestCart({
    guestItems: [
      makeGuestItem({ productId: "product-a", quantity: 2 }),
      makeGuestItem({
        productId: "product-c",
        name: "Fresh Carrots",
        quantity: 3,
      }),
    ],
    initialCart: makeCart([...serverItems.values()]),
    fetchCart: async () => makeCart([...serverItems.values()]),
    addCartItem: async (input) => {
      addCalls.push(input);
      const existing = serverItems.get(input.productId);
      const currentQuantity = existing?.quantity ?? 0;
      const nextQuantity = currentQuantity + input.quantity;
      serverItems.set(
        input.productId,
        makeServerItem(input.productId, {
          quantity: nextQuantity,
          subtotal: nextQuantity * 4,
        })
      );
    },
    onSynced: () => {
      synced = true;
    },
  });

  assert.deepEqual(addCalls, [
    { productId: "product-a", quantity: 2 },
    { productId: "product-c", quantity: 3 },
  ]);
  assert.equal(synced, true);
  assert.equal(result.addedProductIds.length, 2);
  assert.equal(
    result.cart.items.find((item) => item.productId === "product-a").quantity,
    3
  );
  assert.equal(
    result.cart.items.find((item) => item.productId === "product-c").quantity,
    3
  );
});

test("combines duplicate guest products and server quantities while validating stock and availability", async () => {
  const aggregated = aggregateGuestCartItems([
    makeGuestItem({ productId: "product-a", quantity: 2 }),
    makeGuestItem({ productId: "product-a", quantity: 3 }),
    makeGuestItem({ productId: "product-b", quantity: 2 }),
    makeGuestItem({ productId: "product-b", quantity: 1 }),
    makeGuestItem({
      productId: "product-c",
      quantity: 1,
      isAvailable: false,
    }),
    makeGuestItem({
      productId: "product-d",
      quantity: 1,
      stockQuantity: 0,
    }),
  ]);

  assert.deepEqual(
    aggregated.map((item) => [item.productId, item.quantity]),
    [
      ["product-a", 5],
      ["product-b", 3],
      ["product-c", 1],
      ["product-d", 1],
    ]
  );

  const plan = buildCartMergePlan(aggregated, {
    items: [
      makeServerItem("product-a", { quantity: 1, stockQuantity: 6 }),
      makeServerItem("product-e", {
        quantity: 1,
        isAvailable: false,
        availability: false,
        stockQuantity: 0,
        unavailableReason: "Product is no longer available",
      }),
    ],
  });

  assert.deepEqual(plan.items, [
    { productId: "product-a", quantity: 5 },
    { productId: "product-b", quantity: 3 },
  ]);
  assert.deepEqual(plan.skippedProductIds, [
    "product-c",
    "product-d",
  ]);

  const addCalls = [];
  const result = await synchronizeGuestCart({
    guestItems: [
      makeGuestItem({ productId: "product-a", quantity: 2 }),
      makeGuestItem({ productId: "product-a", quantity: 3 }),
      makeGuestItem({
        productId: "product-b",
        quantity: 2,
        stockQuantity: 2,
      }),
      makeGuestItem({
        productId: "product-b",
        quantity: 1,
        stockQuantity: 2,
      }),
    ],
    initialCart: makeCart([
      makeServerItem("product-a", { quantity: 1, stockQuantity: 6 }),
      makeServerItem("product-e", {
        quantity: 1,
        isAvailable: false,
        stockQuantity: 0,
      }),
    ]),
    fetchCart: async () => makeCart([]),
    addCartItem: async (input) => {
      addCalls.push(input);
    },
  });

  assert.deepEqual(addCalls, [
    { productId: "product-a", quantity: 5 },
    { productId: "product-b", quantity: 2 },
  ]);
  assert.equal(result.skippedProductIds.includes("product-e"), false);
});

test("preserves guest storage and rolls back partial additions when synchronization fails", async () => {
  const rollbackCalls = [];
  let synced = false;
  const networkError = new Error("Network unavailable");

  await assert.rejects(
    synchronizeGuestCart({
      guestItems: [
        makeGuestItem({ productId: "product-b", quantity: 2 }),
        makeGuestItem({ productId: "product-c", quantity: 1 }),
      ],
      initialCart: makeCart([
        makeServerItem("product-a", { quantity: 1, stockQuantity: 10 }),
      ]),
      fetchCart: async () => makeCart([]),
      addCartItem: async (input) => {
        if (input.productId === "product-c") {
          throw networkError;
        }
      },
      updateCartItemQuantity: async (...args) => {
        rollbackCalls.push(["update", ...args]);
      },
      removeCartItem: async (...args) => {
        rollbackCalls.push(["remove", ...args]);
      },
      onSynced: () => {
        synced = true;
      },
    }),
    networkError
  );

  assert.equal(synced, false);
  assert.deepEqual(rollbackCalls, [["remove", "product-b"]]);
});

test("rolls back all additions and preserves guest storage when the final cart refresh fails", async () => {
  let fetchCount = 0;
  let synced = false;
  const refreshError = new Error("Refresh failed");

  await assert.rejects(
    synchronizeGuestCart({
      guestItems: [makeGuestItem({ productId: "product-a", quantity: 3 })],
      initialCart: makeCart([
        makeServerItem("product-a", { quantity: 1, stockQuantity: 10 }),
      ]),
      fetchCart: async () => {
        fetchCount += 1;
        if (fetchCount > 0) {
          throw refreshError;
        }
        return makeCart([]);
      },
      addCartItem: async () => {},
      updateCartItemQuantity: async (productId, input) => {
        assert.equal(productId, "product-a");
        assert.equal(input.quantity, 1);
      },
      removeCartItem: async () => {
        assert.fail("Existing server item should be restored, not removed");
      },
      onSynced: () => {
        synced = true;
      },
    }),
    refreshError
  );

  assert.equal(synced, false);
});

test("skips invalid server-rejected items while keeping valid merged items", async () => {
  let synced = false;
  const result = await synchronizeGuestCart({
    guestItems: [
      makeGuestItem({ productId: "product-stale", quantity: 1 }),
      makeGuestItem({ productId: "product-valid", quantity: 2 }),
    ],
    initialCart: makeCart([]),
    fetchCart: async () => makeCart([
      makeServerItem("product-valid", { quantity: 2, stockQuantity: 5 }),
    ]),
    addCartItem: async (input) => {
      if (input.productId === "product-stale") {
        const error = new Error("Product is out of stock");
        error.status = 400;
        throw error;
      }
    },
    onSynced: () => {
      synced = true;
    },
  });

  assert.equal(synced, true);
  assert.deepEqual(result.addedProductIds, ["product-valid"]);
  assert.deepEqual(result.skippedProductIds, ["product-stale"]);
});
