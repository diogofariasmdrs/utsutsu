import { catalog, catalogStatus, loadCatalog } from "../store/catalog.js";
import { productCard } from "../components/products.js";
export async function init({ catalogReady }) {
  const root = document.querySelector("#collection-pieces");
  function render() {
    root.innerHTML =
      catalog.ready && catalog.products.length
        ? '<div class="product-grid">' +
          catalog.products.map(productCard).join("") +
          "</div>"
        : catalogStatus();
  }
  render();
  await catalogReady;
  render();
  root.addEventListener("click", async (event) => {
    if (event.target.closest("[data-retry-catalog]")) {
      const request = loadCatalog(true);
      render();
      await request;
      render();
    }
  });
}
