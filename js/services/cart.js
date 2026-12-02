import {
  products as localProducts,
  stockOf,
  priceOf,
} from "../data/products.js";
const find = (catalog, id) => catalog.find((p) => p.id === id);
export const keyOf = (item) => `${item.productId}:${item.color}:${item.size}`;
export function validItem(item, catalog = localProducts) {
  const p = find(catalog, item?.productId);
  return (
    p &&
    p.colors.includes(item.color) &&
    Object.hasOwn(p.sizes, item.size) &&
    stockOf(p, item.color, item.size) > 0 &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );
}
export function normalize(items, catalog = localProducts) {
  const result = [];
  for (const i of Array.isArray(items) ? items : []) {
    if (!validItem(i, catalog)) continue;
    const p = find(catalog, i.productId),
      key = keyOf(i),
      found = result.find((x) => keyOf(x) === key);
    if (found)
      found.quantity = Math.min(
        stockOf(p, i.color, i.size),
        found.quantity + i.quantity,
      );
    else
      result.push({
        productId: i.productId,
        color: i.color,
        size: i.size,
        quantity: Math.min(i.quantity, stockOf(p, i.color, i.size)),
      });
  }
  return result;
}
export function totals(items, coupon = "", catalog = localProducts) {
  const subtotal = normalize(items, catalog).reduce(
    (s, i) =>
      s + priceOf(find(catalog, i.productId), i.color, i.size) * i.quantity,
    0,
  );
  const discount =
    coupon.trim().toUpperCase() === "UTSUTSU10"
      ? Math.round(subtotal * 0.1)
      : 0;
  return { subtotal, discount, total: subtotal - discount };
}
export function replaceVariant(items, key, patch, catalog = localProducts) {
  return normalize(
    normalize(items, catalog).map((item) =>
      keyOf(item) === key ? { ...item, ...patch } : item,
    ),
    catalog,
  );
}
