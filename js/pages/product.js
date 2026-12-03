import { catalog, loadCatalog, catalogStatus } from "../store/catalog.js";
import {
  colors,
  photo,
  money,
  stockOf,
  priceOf,
  measures,
} from "../data/products.js";
import { presentationOf } from "../data/presentation.js";
import { addToCart } from "../store/cart.js";
import { getFavorites } from "../store/favorites.js";
import { productCard } from "../components/products.js";
import { icon } from "../components/icons.js";
import { mountViewer, viewerMarkup } from "../components/spin-viewer.js";
import { escapeHTML as e, imageURL, assetURL, empty } from "../utils/html.js";

function media(p, color) {
  const look = presentationOf(p);
  const frames = (look.spin || []).map(assetURL);
  const gallery = p.gallery?.length ? p.gallery : [{ src: photo(p, color), label: colors[color].label }];
  const alt = e(`${p.name} — ${colors[color].label}`);
  const stage = viewerMarkup({
    frames: frames.map(e),
    first: imageURL(gallery[0]?.src || photo(p, color)),
    alt,
  });
  const thumbs =
    gallery.length > 1
      ? `<div class="gallery-thumbs" role="group" aria-label="Vistas da peça">${gallery
          .map(
            (g, i) =>
              `<button type="button" data-view="${i}" class="${i ? "" : "chosen"}" aria-label="${e(g.label)}" aria-pressed="${i === 0}"><img src="${imageURL(g.src)}" alt="" loading="lazy" width="120" height="150"></button>`,
          )
          .join("")}</div>`
      : "";
  return { html: `<section class="detail-media" data-theme="${e(color)}">${stage}${thumbs}</section>`, frames, gallery };
}

function details(p) {
  const look = presentationOf(p);
  if (!look.details?.length) return "";
  return `<section class="product-details" aria-labelledby="details-title"><h2 id="details-title">Detalhes</h2><ul>${look.details
    .map(
      (d) =>
        `<li><figure><img src="${imageURL(d.src)}" alt="${e(d.label)}" loading="lazy" width="400" height="500"><figcaption>${e(d.label)}</figcaption></figure></li>`,
    )
    .join("")}</ul>${look.detailNote ? `<p>${e(look.detailNote)}</p>` : ""}</section>`;
}

export async function init({ catalogReady }) {
  const mount = document.querySelector("#product-content");
  mount.innerHTML = catalogStatus();
  await catalogReady;
  function render() {
    if (!catalog.ready) {
      mount.innerHTML = catalogStatus();
      return;
    }
    const params = new URLSearchParams(location.search),
      p = catalog.products.find((p) => p.slug === params.get("slug"));
    if (!p) {
      mount.innerHTML = empty("Peça não encontrada.");
      return;
    }
    let color = p.colors.includes(params.get("color"))
        ? params.get("color")
        : p.defaultColor,
      size = "";
    document.title = p.name + " — UTSUTSU";
    const view = media(p, color);
    mount.innerHTML = `<a class="breadcrumb" href="/shop.html?category=${encodeURIComponent(p.category)}">COLEÇÃO / ${e(p.category)}</a><div class="product-detail-grid">${view.html}<section class="detail-copy"><span class="eyebrow">${e(p.collection)}</span><h1>${e(p.name)}</h1><p>${e(p.detail)}</p><form id="buy-form" class="buy-controls" novalidate><div class="price"><span data-price>${money(p.price)}</span>${p.oldPrice > p.price ? `<del>${money(p.oldPrice)}</del>` : ""}</div><div class="option-label"><span>Cor</span><span data-color-name>${e(colors[color].label)}</span></div><div class="swatches" role="group" aria-label="Escolher cor">${p.colors.map((c) => `<button type="button" class="swatch swatch-${c}" data-color="${c}" aria-pressed="${c === color}" aria-label="Cor ${e(colors[c].label)}"></button>`).join("")}</div><div class="option-label"><span>Tamanho</span><a href="#medidas">Guia de medidas</a></div><div class="sizes" role="group" aria-label="Escolher tamanho">${Object.keys(
      p.sizes,
    )
      .map(
        (s) =>
          `<button type="button" data-size="${e(s)}" aria-pressed="false">${e(s)}</button>`,
      )
      .join(
        "",
      )}</div><p class="stock-note" data-stock aria-live="polite"></p><div class="quantity-row"><span id="quantity-label">Quantidade</span><div class="stepper" role="group" aria-labelledby="quantity-label"><button type="button" data-step="-1" aria-label="Diminuir quantidade">${icon("minus")}</button><input id="quantity" name="quantity" type="number" inputmode="numeric" min="1" max="1" value="1" aria-labelledby="quantity-label"><button type="button" data-step="1" aria-label="Aumentar quantidade">${icon("plus")}</button></div></div><button class="primary add-button" type="submit"><span data-add-label>Adicionar ao carrinho</span> ${icon("bag")}</button><p class="form-error" role="alert" id="buy-error"></p></form><button type="button" class="text-button wishlist favorite-detail ${getFavorites().includes(p.id) ? "selected" : ""}" data-favorite="${e(p.id)}" data-product-name="${e(p.name)}" aria-pressed="${getFavorites().includes(p.id)}">${icon("heart")} <span data-favorite-label>${getFavorites().includes(p.id) ? "Salvo nos favoritos" : "Guardar nos favoritos"}</span></button><details open><summary>Composição e cuidado</summary><p>${e(p.composition)} A especificação final e os cuidados serão confirmados na produção.</p></details><details id="medidas"><summary>Guia de medidas</summary><p>Medidas de referência em centímetros. Substituir pela modelagem final.</p>${["blouse", "jacket"].includes(p.kind) ? `<table><thead><tr><th>Tamanho</th><th>Largura</th><th>Comprimento</th></tr></thead><tbody>${measures.map((row) => "<tr>" + row.map((x) => "<td>" + e(x) + "</td>").join("") + "</tr>").join("")}</tbody></table>` : `<p>${p.kind === "tote" ? "Tote: 40 × 45 cm; alça de 60 cm." : "Cintura / comprimento: P 76/104, M 80/106, G 84/108, GG 88/110."}</p>`}</details></section></div>${details(p)}<section class="related"><div class="section-heading"><h2>No mesmo instante.</h2><a href="/shop.html">Ver coleção</a></div><div class="product-grid">${catalog.products
      .filter((x) => x.id !== p.id)
      .slice(0, 3)
      .map(productCard)
      .join("")}</div></section>`;

    const form = mount.querySelector("#buy-form"),
      quantity = form.elements.quantity,
      error = form.querySelector("#buy-error"),
      stock = form.querySelector("[data-stock]"),
      thumbs = mount.querySelector(".gallery-thumbs");
    const resolved = view.gallery.map((g) => assetURL(g.src));

    function markThumb(src) {
      thumbs?.querySelectorAll("[data-view]").forEach((b) => {
        const on = resolved[Number(b.dataset.view)] === src;
        b.classList.toggle("chosen", on);
        b.setAttribute("aria-pressed", on);
      });
    }
    const viewer = mountViewer(mount.querySelector(".pv-stage"), {
      frames: view.frames,
      onChange: markThumb,
    });

    const max = () => (size ? stockOf(p, color, size) : 1);
    function clampQuantity(value) {
      quantity.value = Math.max(1, Math.min(max(), Math.trunc(Number(value)) || 1));
    }
    function update() {
      form.querySelectorAll("[data-color]").forEach((b) => {
        b.classList.toggle("chosen", b.dataset.color === color);
        b.setAttribute("aria-pressed", b.dataset.color === color);
      });
      form.querySelectorAll("[data-size]").forEach((b) => {
        b.disabled = !stockOf(p, color, b.dataset.size);
        b.classList.toggle("chosen", b.dataset.size === size);
        b.setAttribute("aria-pressed", b.dataset.size === size);
      });
      quantity.max = max();
      clampQuantity(quantity.value);
      const left = size ? stockOf(p, color, size) : 0;
      stock.textContent = size && left <= 3 ? `Últimas ${left} unidades neste tamanho.` : "";
      form.querySelector("[data-price]").textContent = money(priceOf(p, color, size));
      form.querySelector("[data-color-name]").textContent = colors[color].label;
      mount.querySelector(".detail-media").dataset.theme = color;
      error.textContent = "";
    }
    update();

    thumbs?.addEventListener("click", (event) => {
      const b = event.target.closest("[data-view]");
      if (!b) return;
      const g = view.gallery[Number(b.dataset.view)];
      viewer.select(resolved[Number(b.dataset.view)], `${p.name} — ${g.label}`);
      markThumb(resolved[Number(b.dataset.view)]);
    });
    form.addEventListener("click", (event) => {
      const c = event.target.closest("[data-color]"),
        s = event.target.closest("[data-size]"),
        step = event.target.closest("[data-step]");
      if (c) {
        color = c.dataset.color;
        size = "";
        update();
      }
      if (s && !s.disabled) {
        size = s.dataset.size;
        update();
      }
      if (step) clampQuantity(Number(quantity.value) + Number(step.dataset.step));
    });
    quantity.addEventListener("change", () => clampQuantity(quantity.value));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!size) {
        error.textContent = "Selecione um tamanho para continuar.";
        form.querySelector(".sizes").classList.add("needs-choice");
        setTimeout(() => form.querySelector(".sizes").classList.remove("needs-choice"), 600);
        return;
      }
      clampQuantity(quantity.value);
      if (addToCart(p, color, size, Number(quantity.value))) {
        const button = form.querySelector(".add-button"),
          label = button.querySelector("[data-add-label]");
        button.classList.add("is-added");
        label.textContent = "Adicionada ao carrinho";
        clearTimeout(button.timer);
        button.timer = setTimeout(() => {
          button.classList.remove("is-added");
          label.textContent = "Adicionar ao carrinho";
        }, 1800);
      }
    });
  }
  render();
  mount.addEventListener("click", async (event) => {
    if (event.target.closest("[data-retry-catalog]")) {
      const request = loadCatalog(true);
      mount.innerHTML = catalogStatus();
      await request;
      render();
    }
  });
}
