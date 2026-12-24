import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_SHOP_SORT,
  SHOP_SORT_OPTIONS,
  SHOP_SORT_VALUES,
  isShopSort,
  parseShopSort,
} from "../src/lib/shop-sort.ts";

test("supports all expected shop sort options", () => {
  assert.deepEqual(
    SHOP_SORT_VALUES,
    ["newest", "oldest", "price-low-to-high", "price-high-to-low"]
  );
  assert.deepEqual(
    SHOP_SORT_OPTIONS.map((option) => option.value),
    SHOP_SORT_VALUES
  );
  assert.equal(DEFAULT_SHOP_SORT, "newest");
});

test("parseShopSort accepts valid values and trims whitespace", () => {
  for (const value of SHOP_SORT_VALUES) {
    assert.equal(parseShopSort(value), value);
    assert.equal(parseShopSort(` ${value} `), value);
  }
});

test("parseShopSort falls back to newest for missing or invalid values", () => {
  for (const value of [null, undefined, "", "  ", "popular", "price", "NEWEST"]) {
    assert.equal(parseShopSort(value), "newest");
  }
});

test("isShopSort rejects values outside the allowed set", () => {
  assert.equal(isShopSort("oldest"), true);
  assert.equal(isShopSort("price-high-to-low"), true);
  assert.equal(isShopSort("price-asc"), false);
  assert.equal(isShopSort(null), false);
});
