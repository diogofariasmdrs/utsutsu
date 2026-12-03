import { catalog, loadCatalog, catalogStatus } from "../store/catalog.js";
import { getCart, changeCart, removeFromCart } from "../store/cart.js";
import { keyOf, totals } from "../services/cart.js";
import { colors, photo, money, priceOf, stockOf } from "../data/products.js";
import { escapeHTML as e, imageURL, empty } from "../utils/html.js";
export async function init({ catalogReady, page }) {
  const root = document.querySelector("#bag-content"),
    checkout = page === "checkout";
  let coupon = "";
  try {
    coupon = sessionStorage.getItem("utsutsu.coupon") || "";
  } catch {}
  let message = "";
  function render() {
    if (!catalog.ready) {
      root.innerHTML = catalogStatus();
      return;
    }
    const items = getCart();
    if (!items.length) {
      root.innerHTML = empty(
        "Espaço para uma nova escolha.",
        "Seu carrinho está vazio.",
      );
      return;
    }
    const amounts = totals(items, coupon, catalog.products);
    root.innerHTML = `<div class="page-heading"><span class="eyebrow">${checkout ? "REVISÃO DA COMPRA" : "SUA SELEÇÃO"}</span><h1>${checkout ? "Uma última olhada." : "Seu carrinho."}</h1></div><div class="bag-grid"><div>${items
      .map((item) => {
        const p = catalog.products.find((p) => p.id === item.productId),
          key = keyOf(item);
        return `<article class="bag-item" data-cart-key="${e(key)}"><a href="/product.html?slug=${encodeURIComponent(p.slug)}"><img src="${imageURL(photo(p, item.color))}" alt="${e(p.name)}" width="180" height="220"></a><div><a class="bag-name" href="/product.html?slug=${encodeURIComponent(p.slug)}">${e(p.name)}</a><p class="unit-price">${money(priceOf(p, item.color, item.size))} <span>por unidade</span></p><div class="bag-options"><label>Cor<select data-change="color" ${checkout ? "disabled" : ""}>${p.colors.map((c) => `<option value="${c}" ${c === item.color ? "selected" : ""}>${e(colors[c].label)}</option>`).join("")}</select></label><label>Tamanho<select data-change="size" ${checkout ? "disabled" : ""}>${Object.keys(
          p.sizes,
        )
          .map(
            (s) =>
              `<option ${!stockOf(p, item.color, s) ? "disabled" : ""} ${s === item.size ? "selected" : ""}>${e(s)}</option>`,
          )
          .join(
            "",
          )}</select></label><label>Qtd.<input data-change="quantity" aria-label="Quantidade ${e(p.name)}" type="number" min="1" max="${stockOf(p, item.color, item.size)}" value="${item.quantity}" ${checkout ? "disabled" : ""}></label></div>${checkout ? "" : '<button class="text-button remove" data-remove>Remover</button>'}</div><strong aria-label="Subtotal">${money(priceOf(p, item.color, item.size) * item.quantity)}</strong></article>`;
      })
      .join(
        "",
      )}<a class="text-link" href="${checkout ? "/bag.html" : "/shop.html"}">${checkout ? "Editar carrinho" : "Continuar explorando"}</a></div><aside class="order-summary"><h2>Resumo</h2><div><span>Subtotal</span><span>${money(amounts.subtotal)}</span></div>${amounts.discount ? `<div><span>Desconto · UTSUTSU10</span><span>− ${money(amounts.discount)}</span></div>` : ""}<div><span>Frete</span><span>A definir</span></div><div class="total"><span>Total parcial</span><span>${money(amounts.total)}</span></div>${checkout ? '<div class="checkout-notice"><h3>O próximo capítulo está sendo preparado.</h3><p>Os pagamentos ainda não estão disponíveis. Sua seleção permanece no carrinho; nenhum pedido foi criado e nenhuma cobrança será realizada.</p><a class="outline-button" href="/contact.html">Informações da loja</a></div>' : `<form class="coupon" id="coupon-form"><label class="sr-only" for="coupon">Cupom</label><input id="coupon" name="coupon" value="${e(coupon)}" placeholder="Seu cupom"><button>Aplicar</button></form><p class="fine-print">Teste o cupom UTSUTSU10.</p>${coupon ? '<button class="text-button" data-remove-coupon>Remover cupom</button>' : ""}<p role="status">${e(message)}</p><a class="primary" href="/checkout.html">Finalizar compra</a>`}<p class="fine-print">Coleção e valores demonstrativos. O frete não está incluído.</p></aside></div>`;
  }
  render();
  await catalogReady;
  render();
  window.addEventListener("cart:change", render);
  root.addEventListener("change", (event) => {
    const input = event.target.closest("[data-change]");
    if (!input || checkout) return;
    const key = input.closest("[data-cart-key]").dataset.cartKey;
    const patch = {
      [input.dataset.change]:
        input.dataset.change === "quantity"
          ? Math.max(1, Math.trunc(Number(input.value)) || 1)
          : input.value,
    };
    if (patch.color) {
      const item = getCart().find((i) => keyOf(i) === key),
        p = catalog.products.find((p) => p.id === item.productId);
      if (!stockOf(p, patch.color, item.size)) {
        message =
          "O tamanho atual não está disponível nesta cor. Escolha outro tamanho primeiro.";
        render();
        return;
      }
    }
    changeCart(key, patch);
  });
  root.addEventListener("click", async (event) => {
    if (event.target.closest("[data-remove]"))
      removeFromCart(event.target.closest("[data-cart-key]").dataset.cartKey);
    if (event.target.closest("[data-remove-coupon]")) {
      coupon = "";
      try {
        sessionStorage.removeItem("utsutsu.coupon");
      } catch {}
      message = "Cupom removido.";
      render();
    }
    if (event.target.closest("[data-retry-catalog]")) {
      const request = loadCatalog(true);
      render();
      await request;
      render();
    }
  });
  root.addEventListener("submit", (event) => {
    if (event.target.id !== "coupon-form") return;
    event.preventDefault();
    const code = new FormData(event.target).get("coupon").trim().toUpperCase();
    if (code === "UTSUTSU10") {
      coupon = code;
      try {
        sessionStorage.setItem("utsutsu.coupon", code);
      } catch {}
      message = "Cupom de demonstração aplicado: 10%.";
    } else
      message = "Cupom inválido. Experimente UTSUTSU10 nesta demonstração.";
    render();
  });
}
