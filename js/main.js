import "../css/main.css";
import { renderHeader } from "./components/header.js";
import { renderFooter } from "./components/footer.js";
import { initFavorites } from "./components/products.js";
import { initSession } from "./store/session.js";
import { loadCatalog } from "./store/catalog.js";
import { initAnimations } from "./animations/scroll.js";
import { empty } from "./utils/html.js";
const pages = {
  home: () => import("./pages/home.js"),
  shop: () => import("./pages/shop.js"),
  favorites: () => import("./pages/shop.js"),
  product: () => import("./pages/product.js"),
  collections: () => import("./pages/collections.js"),
  about: () => import("./pages/about.js"),
  contact: () => import("./pages/contact.js"),
  bag: () => import("./pages/bag.js"),
  checkout: () => import("./pages/checkout.js"),
  login: () => import("./pages/auth.js"),
  register: () => import("./pages/auth.js"),
  recover: () => import("./pages/auth.js"),
  "reset-password": () => import("./pages/auth.js"),
  "auth-callback": () => import("./pages/auth.js"),
  account: () => import("./pages/account.js"),
  orders: () => import("./pages/account.js"),
  admin: () => import("./pages/admin.js"),
};
async function start() {
  renderHeader();
  renderFooter();
  initFavorites();
  const sessionReady = initSession(),
    catalogReady = loadCatalog(),
    page = document.body.dataset.page;
  if (page === "home" && !["/", "/index.html"].includes(location.pathname)) {
    document.querySelector("main").innerHTML = empty(
      "Este caminho ainda não existe.",
    );
    return;
  }
  try {
    const module = await pages[page]?.();
    await module?.init({ sessionReady, catalogReady, page });
  } catch (error) {
    console.error("Page initialization failed", error);
    document.querySelector("main").innerHTML = empty(
      "Não foi possível abrir esta página.",
      "Atualize a página e tente novamente.",
    );
  }
  document.querySelector("[data-page-loading]")?.remove();
  if (location.hash) {
    try {
      document
        .getElementById(decodeURIComponent(location.hash.slice(1)))
        ?.scrollIntoView();
    } catch {}
  }
  initAnimations().catch(() => {});
}
start();
