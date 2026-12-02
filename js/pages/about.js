import { catalog } from "../store/catalog.js";
import { productCard } from "../components/products.js";

// Página Sobre: o português vem do HTML; o inglês fica aqui (mesmas chaves data-i18n).
const en = {
  coverLabel: "ABOUT CAMEMORI",
  coverLede: "A way of inhabiting the present.",
  brandLabel: "THE BRAND",
  brandTitle: "CAMEMORI AND UTSUTSU.",
  brand1:
    "CAMEMORI is an independent streetwear label with references from Japan. UTSUTSU is its store: a place to discover the collections, explore the pieces and find your own way of dressing.",
  brand2:
    "A garment holds the shape of the person wearing it. A fold, a gesture, the wear of an ordinary day. We do not want to erase those traces. We want to make room for them.",
  nameTitle: "REALITY.",
  name1:
    "Utsutsu (現) means reality, the state of being awake. In classical Japanese poetry the word appears next to yume (夢), dream, as two sides of the same question.",
  name2: "Hence the brand's line: between dreams and reality. Clothes for the day that is happening now.",
  quote: "We are here. For a moment.",
  symbolsLabel: "THE TREE AND THE RED MOON",
  symbolsTitle: "BEAUTY NEED NOT REMAIN UNTOUCHED.",
  symbols1: "Blossoms fall. Light changes. Time moves on. What belongs to you finds a way to stay.",
  symbols2:
    "That is why the cherry tree and the red moon are on the pieces: branches embroidered on the chest and shoulder, and on the back of the jacket the whole tree before the red sun. The crimson of the panels is called Blood Moon.",
  collectionLabel: "UTSUTSU COLLECTION",
  collectionTitle: "THREE PIECES.",
  collectionLink: "See the collection",
  f1t: "Colours",
  f1: "Black, with Blood Moon crimson panels.",
  f2t: "Embroidery",
  f2: "Cherry branches; on the back of the jacket, the whole tree before the red sun.",
  f3t: "Fastenings",
  f3: "Snap buttons on the jacket and the long-sleeve blouse; frog knots on the short-sleeve one.",
  f4t: "Fit",
  f4: "Wide, puffed sleeves with ribbed cuffs; the jacket can be worn open or closed.",
  f5t: "Pockets",
  f5: "Concealed pockets on the chest and sleeve of the jacket.",
  close: "Wear your own rhythm. The present never repeats.",
  cta: "Explore the pieces",
};

export async function init({ catalogReady }) {
  const nodes = [...document.querySelectorAll("[data-i18n]")];
  const pt = Object.fromEntries(nodes.map((n) => [n.dataset.i18n, n.textContent]));
  const main = document.querySelector(".about-page");
  document.querySelectorAll("[data-language]").forEach((button) =>
    button.addEventListener("click", () => {
      const lang = button.dataset.language,
        text = lang === "en" ? en : pt;
      main.lang = lang === "en" ? "en" : "pt-BR";
      nodes.forEach((n) => {
        if (text[n.dataset.i18n]) n.textContent = text[n.dataset.i18n];
      });
      document.querySelectorAll("[data-language]").forEach((b) => {
        b.classList.toggle("active", b === button);
        b.setAttribute("aria-pressed", b === button);
      });
    }),
  );

  // As três peças vêm do catálogo (mesmos cards da loja, com favoritos).
  const products = document.querySelector("#about-products");
  await catalogReady;
  const render = () => {
    if (catalog.ready) products.innerHTML = catalog.products.slice(0, 3).map(productCard).join("");
  };
  render();
  window.addEventListener("catalog:change", render);
}
