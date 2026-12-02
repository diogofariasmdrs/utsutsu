import { storefront } from "../data/storefront.js";
import { catalog, loadCatalog, catalogStatus } from "../store/catalog.js";
import { photo } from "../data/products.js";
import { productCard } from "../components/products.js";
import { icon } from "../components/icons.js";
import { escapeHTML as e, imageURL, assetURL } from "../utils/html.js";
export async function init({ catalogReady }) {
  document.querySelector(".hero-model").src = assetURL(storefront.hero.image);
  document.querySelector(".hero-word").textContent = storefront.hero.word;
  document.querySelector("[data-collection-photo]").src =
    assetURL(storefront.collection.image);
  document.querySelector("[data-benefits]").innerHTML = storefront.benefits
    .map(
      (item) =>
        `<a href="${e(item.to)}">${icon(item.icon)}<div><h2>${e(item.title)}</h2><p>${e(item.text)}</p></div></a>`,
    )
    .join("");
  function render() {
    document.querySelector("[data-categories]").innerHTML =
      storefront.categories
        .map((c) => {
          const p = catalog.products.find((p) => p.category === c.name);
          return p
            ? `<a class="category-tile" href="/shop.html?category=${encodeURIComponent(c.name)}"><div class="category-picture"><img src="${imageURL(photo(p))}" alt="" loading="lazy" width="120" height="150"></div><div><h2>${e(c.name)}</h2><p>${e(c.text)}</p><span>Explorar</span></div></a>`
            : "";
        })
        .join("");
    document.querySelector("[data-featured]").innerHTML =
      catalog.ready && catalog.products.length
        ? `<div class="featured-grid">${catalog.products.slice(0, 4).map(productCard).join("")}</div>`
        : catalogStatus();
  }
  render();
  await catalogReady;
  render();
  document
    .querySelector("[data-featured]")
    .addEventListener("click", async (event) => {
      if (event.target.closest("[data-retry-catalog]")) {
        const request = loadCatalog(true);
        render();
        await request;
        render();
      }
    });
}
