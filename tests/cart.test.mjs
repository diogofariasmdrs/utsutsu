import test from "node:test";
import assert from "node:assert/strict";
import {
  normalize,
  totals,
  keyOf,
  replaceVariant,
} from "../js/services/cart.js";
const item = { productId: "uts-103", color: "moon", size: "M", quantity: 2 };
test("ignores tampered persisted data and sold-out sizes", () => {
  assert.deepEqual(
    normalize([
      { ...item, quantity: -1 },
      { ...item, size: "GG" },
      { ...item, color: "unknown" },
      { ...item, productId: "fake" },
      null,
    ]),
    [],
  );
});
test("merges duplicate variants and caps aggregate quantity by stock", () => {
  assert.equal(
    normalize([
      { ...item, quantity: 10 },
      { ...item, quantity: 9 },
    ])[0].quantity,
    8,
  );
});
test("a size/color edit merges a colliding cart line", () => {
  const other = { ...item, size: "G", quantity: 3 };
  const result = replaceVariant([item, other], keyOf(item), {
    size: "G",
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].quantity, 5);
});
test("totals use catalog prices, cent precision and normalized coupons", () => {
  assert.deepEqual(totals([item], " utsutsu10 "), {
    subtotal: 49800,
    discount: 4980,
    total: 44820,
  });
  assert.equal(totals([{ ...item, price: 1 }], "fake").total, 49800);
});
test("stock limits are recomputed when switching sizes", () => {
  assert.equal(
    replaceVariant([{ ...item, quantity: 12 }], keyOf(item), { size: "G" })[0]
      .quantity,
    6,
  );
});
