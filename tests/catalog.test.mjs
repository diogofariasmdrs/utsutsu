import assert from "node:assert/strict";
import test from "node:test";
import { mapProduct, fetchCatalog } from "../js/services/catalog.js";
import { normalize, totals } from "../js/services/cart.js";
const row = {
  id: "database-uuid",
  catalog_key: "uts-001",
  name: "Reality Tee",
  slug: "reality-tee",
  category: "Blusas",
  price_cents: 19900,
  default_color: "bone",
  images: { bone: "/bone.png", obsidian: "/black.png" },
  collections: { name: "CAMEMORI" },
  variants: [
    { color: "bone", size: "M", stock: 2, price_cents: null },
    { color: "obsidian", size: "M", stock: 0, price_cents: null },
    { color: "bone", size: "P", stock: 3, price_cents: 20900 },
  ],
};
test("database mapping preserves cart keys, per-color stock and SKU prices", () => {
  const product = mapProduct(row);
  assert.equal(product.id, "uts-001");
  assert.equal(product.databaseId, "database-uuid");
  assert.equal(product.stockByColor.bone.M, 2);
  assert.equal(product.stockByColor.obsidian.M, 0);
  assert.equal(product.collection, "CAMEMORI");
  assert.deepEqual(Object.keys(product.sizes), ["P", "M"]);
  const items = normalize(
    [
      { productId: "uts-001", color: "bone", size: "M", quantity: 10 },
      { productId: "uts-001", color: "obsidian", size: "M", quantity: 1 },
    ],
    [product],
  );
  assert.equal(items.length, 1);
  assert.equal(items[0].quantity, 2);
  assert.equal(totals(items, "", [product]).total, 39800);
  assert.equal(
    totals(
      [{ productId: "uts-001", color: "bone", size: "P", quantity: 1 }],
      "",
      [product],
    ).total,
    20900,
  );
});
test("catalog query filters published products and maps real data, with no error fallback", async () => {
  const calls = [];
  const query = {
    select(value) {
      calls.push(["select", value]);
      return this;
    },
    eq(...args) {
      calls.push(["eq", ...args]);
      return this;
    },
    order(value) {
      calls.push(["order", value]);
      return this;
    },
    then(resolve) {
      return Promise.resolve({ data: [row], error: null }).then(resolve);
    },
  };
  const result = await fetchCatalog({
    from(table) {
      assert.equal(table, "products");
      return query;
    },
  });
  assert.equal(result[0].price, 19900);
  assert.ok(
    calls.some((c) => c[0] === "eq" && c[1] === "published" && c[2] === true),
  );
  query.then = (resolve) =>
    Promise.resolve({ data: null, error: new Error("offline") }).then(resolve);
  await assert.rejects(fetchCatalog({ from: () => query }), /offline/);
});
