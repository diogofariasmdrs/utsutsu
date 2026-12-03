import { money, photo, colors } from "../data/products.js";
import { getFavorites, toggleFavorite } from "../store/favorites.js";
import { escapeHTML as e, imageURL } from "../utils/html.js";
import { icon } from "./icons.js";
export function productCard(p) {
  const selected = getFavorites().includes(p.id);
  const href = "/product.html?slug=" + encodeURIComponent(p.slug);
  return `<article class="product-card"><a href="${href}" class="product-photo"><img src="${imageURL(photo(p))}" alt="${e(p.name)}" loading="lazy" width="600" height="800"></a><button class="favorite-button ${selected ? "selected" : ""}" data-favorite="${e(p.id)}" data-product-name="${e(p.name)}" aria-pressed="${selected}" aria-label="${selected ? "Remover" : "Adicionar"} ${e(p.name)} ${selected ? "dos" : "aos"} favoritos">${icon("heart")}</button><div class="card-caption"><div><a href="${href}">${e(p.name)}</a><span>${e(p.category)} · ${e(colors[p.defaultColor]?.label)}</span></div><div class="card-price"><span>${money(p.price)}</span>${p.oldPrice > p.price ? `<del>${money(p.oldPrice)}</del>` : ""}</div></div></article>`;
}
export function initFavorites() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-favorite]");
    if (button) toggleFavorite(button.dataset.favorite);
  });
  window.addEventListener("favorites:change", () =>
    document.querySelectorAll("[data-favorite]").forEach((button) => {
      const selected = getFavorites().includes(button.dataset.favorite);
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", selected);
      button.setAttribute(
        "aria-label",
        `${selected ? "Remover" : "Adicionar"} ${button.dataset.productName || "peça"} ${selected ? "dos" : "aos"} favoritos`,
      );
      const label = button.querySelector("[data-favorite-label]");
      if (label) label.textContent = selected ? "Salvo nos favoritos" : "Guardar nos favoritos";
    }),
  );
}
