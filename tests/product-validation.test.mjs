import test from "node:test";
import assert from "node:assert/strict";

import { validateProductForm } from "../src/lib/product-validation.ts";

const VALID_BASE_VALUES = {
  name: "Organic Carrots",
  description: "Freshly harvested carrots",
  categoryId: "507f1f77bcf86cd799439011",
  price: "4.50",
  discountedPrice: "",
  unit: "1 kg",
  stockQuantity: "10",
};

test("accepts zero and safe non-negative integers for stockQuantity", () => {
  for (const stockQuantity of ["0", "1", "25", String(Number.MAX_SAFE_INTEGER)]) {
    const errors = validateProductForm(
      { ...VALID_BASE_VALUES, stockQuantity },
      null,
      { requireImage: false }
    );
    assert.equal(errors.stockQuantity, undefined);
  }
});

test("rejects negative, decimal, non-numeric, blank, and unsafe integer stockQuantity", () => {
  const invalidValues = [
    "",
    "   ",
    "-1",
    "1.5",
    "abc",
    "1e3",
    "9007199254740992",
    "99999999999999999999",
  ];

  for (const stockQuantity of invalidValues) {
    const errors = validateProductForm(
      { ...VALID_BASE_VALUES, stockQuantity },
      null,
      { requireImage: false }
    );
    assert.equal(
      errors.stockQuantity,
      "Stock quantity must be a non-negative whole number."
    );
  }
});
