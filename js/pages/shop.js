import { catalog, loadCatalog, catalogStatus } from "../store/catalog.js";
import { productCard } from "../components/products.js";
import { getFavorites } from "../store/favorites.js";
export async function init({ catalogReady, page }) {
  const form = document.querySelector("#shop-filters"),
    results = document.querySelector("#shop-results"),
    count = document.querySelector("#result-count");
  const categories = ["Todas", "Blusas", "Jaquetas", "Moletons"];
  function readURL() {
    const p = new URLSearchParams(location.search);
    form.elements.query.value = p.get("q") || "";
    form.elements.size.value = p.get("size") || "Todos";
    form.elements.sort.value = p.get("sort") || "featured";
    form.elements.max.value = p.get("max") || "";
    form.elements.category.value = categories.includes(p.get("category"))
      ? p.get("category")
      : "Todas";
  }
  function render() {
    const data = new FormData(form),
      category = data.get("category"),
      size = data.get("size"),
      query = data.get("query").toLocaleLowerCase(),
      max = data.get("max"),
      sort = data.get("sort");
    form.querySelectorAll("[data-category]").forEach((b) => {
      b.classList.toggle("active", b.dataset.category === category);
      b.setAttribute("aria-pressed", b.dataset.category === category);
    });
    if (!catalog.ready) {
      results.innerHTML = catalogStatus();
      count.textContent = "";
      return;
    }
    const items = catalog.products
      .filter(
        (p) =>
          (page !== "favorites" || getFavorites().includes(p.id)) &&
          (category === "Todas" || p.category === category) &&
          (size === "Todos" || p.sizes[size] > 0) &&
          (!max || p.price <= Number(max) * 100) &&
          (p.name + " " + p.description).toLocaleLowerCase().includes(query),
      )
      .sort((a, b) =>
        sort === "low"
          ? a.price - b.price
          : sort === "high"
            ? b.price - a.price
            : 0,
      );
    count.textContent =
      items.length + " " + (items.length === 1 ? "peça" : "peças");
    results.innerHTML = items.length
      ? '<div class="product-grid">' +
        items.map(productCard).join("") +
        "</div>"
      : '<div class="empty"><h2>Nenhuma peça por aqui.</h2><button class="outline-button" data-clear-filters>Limpar filtros</button></div>';
  }
  function change() {
    const d = new FormData(form),
      p = new URLSearchParams();
    for (const [key, value] of [
      ["category", d.get("category")],
      ["q", d.get("query")],
      ["size", d.get("size")],
      ["sort", d.get("sort")],
      ["max", d.get("max")],
    ])
      if (value && !["Todas", "Todos", "featured"].includes(value))
        p.set(key, value);
    history.replaceState(null, "", location.pathname + (p.size ? "?" + p : ""));
    render();
  }
  readURL();
  render();
  await catalogReady;
  render();
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", change);
  form.addEventListener("change", change);
  form.addEventListener("click", (event) => {
    const b = event.target.closest("[data-category]");
    if (b) {
      form.elements.category.value = b.dataset.category;
      change();
    }
  });
  results.addEventListener("click", async (event) => {
    if (event.target.closest("[data-clear-filters]")) {
      form.reset();
      change();
    }
    if (event.target.closest("[data-retry-catalog]")) {
      const request = loadCatalog(true);
      render();
      await request;
      render();
    }
  });
  window.addEventListener("popstate", () => {
    readURL();
    render();
  });
  if (page === "favorites") window.addEventListener("favorites:change", render);
  if (new URLSearchParams(location.search).has("search"))
    form.elements.query.focus();
}
