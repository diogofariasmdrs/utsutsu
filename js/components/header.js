import { icon } from "./icons.js";
import { storefront } from "../data/storefront.js";
import { getCart } from "../store/cart.js";
import { sessionState } from "../store/session.js";
import { escapeHTML as e } from "../utils/html.js";
export function renderHeader() {
  const mount = document.querySelector("#site-header");
  mount.innerHTML = `<div class="store-announcement"><p>${e(storefront.announcement.text)}</p><a href="${e(storefront.announcement.to)}">${e(storefront.announcement.label)}</a></div><header class="header">
 <a class="brand" href="/index.html" aria-label="CAMEMORI — início"><img class="camemori-logo" src="/assets/brand/camemori.png" alt="CAMEMORI" width="51" height="65"></a>
 <nav class="nav" id="main-nav" aria-label="Navegação principal">${[
   ["index", "INÍCIO"],
   ["collections", "COLEÇÃO"],
   ["about", "SOBRE"],
   ["contact", "CONTATO"],
 ]
   .map(
     ([page, label]) =>
       `<a href="/${page}.html" class="${document.body.dataset.page === (page === "index" ? "home" : page) ? "active" : ""}">${label}</a>`,
   )
   .join("")}</nav>
 <div class="header-actions"><a href="/shop.html?search=1" aria-label="Pesquisar peças">${icon("search")}</a><a data-account href="/login.html?next=%2Faccount.html" class="account-link" aria-label="Entrar na minha conta">${icon("user")}</a><a href="/favorites.html" class="favorite-nav" aria-label="Favoritos">${icon("heart")}</a><a href="/bag.html" class="bag-link" data-bag aria-label="Carrinho com 0 itens">${icon("bag")}<span>0</span></a><button class="menu-toggle" aria-controls="main-nav" aria-expanded="false" aria-label="Abrir menu">☰</button></div></header>`;
  const menu = mount.querySelector(".menu-toggle"),
    nav = mount.querySelector(".nav");
  function close() {
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Abrir menu");
    menu.textContent = "☰";
  }
  menu.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", open);
    menu.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    menu.textContent = open ? "✕" : "☰";
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      close();
      menu.focus();
    }
  });
  function update() {
    const count = getCart().reduce((s, i) => s + i.quantity, 0),
      bag = mount.querySelector("[data-bag]");
    bag.setAttribute(
      "aria-label",
      `Carrinho com ${count} ${count === 1 ? "item" : "itens"}`,
    );
    bag.querySelector("span").textContent = count;
    const account = mount.querySelector("[data-account]"),
      user = sessionState.user;
    account.href = user ? "/account.html" : "/login.html?next=%2Faccount.html";
    account.setAttribute(
      "aria-label",
      user ? "Minha conta — conectado" : "Entrar na minha conta",
    );
    account.classList.toggle("signed-in", !!user);
  }
  ["cart:change", "auth:change"].forEach((event) =>
    window.addEventListener(event, update),
  );
  update();
}
