import { normalize, keyOf, replaceVariant } from "../services/cart.js";
import { stockOf } from "../data/products.js";
import { catalog } from "./catalog.js";
import { announce } from "../utils/html.js";
const key = "utsutsu.cart.v2";
const read = () => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};
let raw = read();
export const getCart = () =>
  catalog.ready ? normalize(raw, catalog.products) : [];
function save(items) {
  if (!catalog.ready) return;
  raw = normalize(items, catalog.products);
  try {
    localStorage.setItem(key, JSON.stringify(raw));
  } catch {
    announce("Não foi possível salvar o carrinho neste navegador.");
  }
  window.dispatchEvent(new Event("cart:change"));
}
export function addToCart(product, color, size, quantity = 1) {
  if (
    !catalog.ready ||
    !product.colors.includes(color) ||
    !stockOf(product, color, size)
  ) {
    announce("Selecione uma cor e um tamanho disponíveis.");
    return false;
  }
  const items = getCart();
  const existing =
    items.find(
      (i) => i.productId === product.id && i.color === color && i.size === size,
    )?.quantity || 0;
  const available = stockOf(product, color, size) - existing;
  if (available <= 0) {
    announce("Você já adicionou todo o estoque disponível dessa variante.");
    return false;
  }
  const amount = Math.min(Math.max(1, Math.trunc(quantity) || 1), available);
  save([...items, { productId: product.id, color, size, quantity: amount }]);
  announce(
    `${product.name} adicionada ao carrinho.${amount < quantity ? " Quantidade ajustada ao estoque." : ""}`,
  );
  return true;
}
export const changeCart = (key, patch) =>
  save(replaceVariant(getCart(), key, patch, catalog.products));
export const removeFromCart = (key) =>
  save(getCart().filter((i) => keyOf(i) !== key));
window.addEventListener("catalog:change", () => {
  if (catalog.ready) save(raw);
});
window.addEventListener("storage", (event) => {
  if (event.key === key || event.key === null) {
    raw = read();
    window.dispatchEvent(new Event("cart:change"));
  }
});
