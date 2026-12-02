import { products as localProducts } from "../data/products.js";
import { supabase } from "../services/supabase.js";
import { fetchCatalog } from "../services/catalog.js";
import { escapeHTML } from "../utils/html.js";
export const catalog = {
  products: supabase ? [] : localProducts,
  loading: Boolean(supabase),
  error: "",
  ready: !supabase,
};
let pending;
export async function loadCatalog(force = false) {
  if (pending && !force) return pending;
  pending = (async () => {
    if (!supabase) return catalog;
    catalog.loading = true;
    catalog.ready = false;
    catalog.error = "";
    try {
      catalog.products = await fetchCatalog(supabase);
      catalog.ready = true;
    } catch {
      catalog.products = [];
      catalog.error = "Não foi possível carregar as peças. Tente novamente.";
    } finally {
      catalog.loading = false;
      window.dispatchEvent(new Event("catalog:change"));
    }
    return catalog;
  })();
  return pending;
}
export function catalogStatus() {
  return `<div class="catalog-status" role="${catalog.error ? "alert" : "status"}"><p>${escapeHTML(catalog.loading ? "Carregando as peças…" : catalog.error || "Novas peças estão a caminho.")}</p>${catalog.error ? '<button class="outline-button" data-retry-catalog>Tentar novamente</button>' : ""}</div>`;
}
