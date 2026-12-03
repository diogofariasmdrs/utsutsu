// Checkout demonstrativo: dados de entrega + forma de pagamento.
// Nenhum dado deste formulário é salvo (Supabase, localStorage, sessionStorage ou console) nem enviado.
// Integração futura: trocar os campos de cartão pelos campos hospedados do provedor e enviar só o token.
import { catalog, loadCatalog, catalogStatus } from "../store/catalog.js";
import { getCart } from "../store/cart.js";
import { totals } from "../services/cart.js";
import { colors, photo, money, priceOf } from "../data/products.js";
import {
  masks,
  cardBrand,
  validateCheckout,
  installmentOptions,
  UF,
} from "../services/payment.js";
import { icon } from "../components/icons.js";
import { escapeHTML as e, imageURL, empty } from "../utils/html.js";

const field = (name, label, attrs = "", wide = "") =>
  `<label class="field ${wide}"><span>${label}</span><input name="${name}" ${attrs}><small class="field-error" data-error="${name}"></small></label>`;

export async function init({ catalogReady }) {
  const root = document.querySelector("#bag-content");
  let coupon = "";
  try {
    coupon = sessionStorage.getItem("utsutsu.coupon") || "";
  } catch {}

  function summary(items, amounts) {
    return `<aside class="order-summary checkout-summary" aria-label="Resumo do pedido"><h2>Resumo</h2><ul class="summary-items">${items
      .map((item) => {
        const p = catalog.products.find((x) => x.id === item.productId),
          unit = priceOf(p, item.color, item.size);
        return `<li><img src="${imageURL(photo(p, item.color))}" alt="" width="72" height="90"><div><strong>${e(p.name)}</strong><span>${e(colors[item.color].label)} · ${e(item.size)} · ${item.quantity} × ${money(unit)}</span></div><span>${money(unit * item.quantity)}</span></li>`;
      })
      .join("")}</ul><div><span>Subtotal</span><span>${money(amounts.subtotal)}</span></div>${amounts.discount ? `<div><span>Desconto · UTSUTSU10</span><span>− ${money(amounts.discount)}</span></div>` : ""}<div><span>Frete</span><span>A calcular</span></div><div class="total"><span>Total</span><span>${money(amounts.total)}</span></div><a class="text-link" href="/bag.html">Editar carrinho</a></aside>`;
  }

  function render() {
    if (!catalog.ready) {
      root.innerHTML = catalogStatus();
      return;
    }
    const items = getCart();
    if (!items.length) {
      root.innerHTML = empty("Seu carrinho está vazio.", "Escolha uma peça para finalizar a compra.");
      return;
    }
    const amounts = totals(items, coupon, catalog.products);
    root.innerHTML = `<div class="page-heading checkout-heading"><h1>Finalizar compra</h1></div><div class="checkout-grid"><form id="checkout-form" class="checkout-form" novalidate autocomplete="on"><fieldset><legend>Contato</legend><div class="field-grid">${field("name", "Nome completo", 'autocomplete="name" required', "wide")}${field("email", "E-mail", 'type="email" autocomplete="email" required')}${field("cpf", "CPF", 'inputmode="numeric" autocomplete="off" maxlength="14" required')}${field("phone", "Telefone", 'type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="15" required')}</div></fieldset><fieldset><legend>Entrega</legend><div class="field-grid">${field("cep", "CEP", 'inputmode="numeric" autocomplete="postal-code" maxlength="9" required')}${field("street", "Endereço", 'autocomplete="address-line1" required', "wide")}${field("number", "Número", 'inputmode="numeric" required')}${field("complement", "Complemento", 'autocomplete="address-line2"')}${field("district", "Bairro", 'autocomplete="address-level3" required')}${field("city", "Cidade", 'autocomplete="address-level2" required')}<label class="field"><span>Estado</span><select name="state" autocomplete="address-level1" required><option value="">Selecione</option>${UF.map((uf) => `<option>${uf}</option>`).join("")}</select><small class="field-error" data-error="state"></small></label></div></fieldset><fieldset><legend>Pagamento</legend><p class="test-env">Ambiente de teste. Nenhuma cobrança é realizada. Cartão de teste: 4242 4242 4242 4242, validade futura, CVC 123.</p><div class="pay-methods" role="radiogroup" aria-label="Forma de pagamento"><label class="pay-method"><input type="radio" name="method" value="card" checked>${icon("card")}<span>Cartão de crédito</span></label><label class="pay-method"><input type="radio" name="method" value="pix">${icon("pix")}<span>Pix</span></label><label class="pay-method"><input type="radio" name="method" value="boleto">${icon("barcode")}<span>Boleto</span></label></div><div class="pay-panel" data-panel="card"><div class="field-grid">${field("cardNumber", "Número do cartão", 'inputmode="numeric" autocomplete="cc-number" maxlength="23" aria-describedby="card-brand"', "wide card-number")}<span class="card-brand" id="card-brand" aria-live="polite"></span>${field("cardName", "Nome do titular", 'autocomplete="cc-name" spellcheck="false"', "wide")}${field("cardExpiry", "Validade", 'inputmode="numeric" autocomplete="cc-exp" placeholder="MM/AA" maxlength="5"')}${field("cardCvc", "Código de segurança", 'inputmode="numeric" autocomplete="cc-csc" maxlength="4"')}<label class="field wide"><span>Parcelamento</span><select name="installments">${installmentOptions(amounts.total)
      .map((o) => `<option value="${o.times}">${o.times}× de ${money(o.each)} sem juros</option>`)
      .join("")}</select><small class="field-error" data-error="installments"></small></label></div></div><div class="pay-panel" data-panel="pix" hidden><p>O código Pix e o QR Code aparecem após a confirmação do pedido.</p></div><div class="pay-panel" data-panel="boleto" hidden><p>O boleto é gerado após a confirmação do pedido.</p></div></fieldset><p class="form-error" role="alert" data-form-error></p><button class="primary checkout-submit" type="submit">${icon("lock")}<span data-submit-label>Pagar ${money(amounts.total)}</span></button></form>${summary(items, amounts)}</div>`;
    bind(amounts);
  }

  function bind(amounts) {
    const form = root.querySelector("#checkout-form");
    const brandOut = form.querySelector("#card-brand");
    const submitLabel = form.querySelector("[data-submit-label]");
    const maskFor = { cpf: masks.cpf, phone: masks.phone, cep: masks.cep, cardNumber: masks.card, cardExpiry: masks.expiry, cardCvc: masks.cvc };
    form.addEventListener("input", (event) => {
      const input = event.target;
      const fn = maskFor[input.name];
      if (fn) {
        const end = input.selectionEnd === input.value.length;
        input.value = fn(input.value);
        if (end) input.setSelectionRange(input.value.length, input.value.length);
      }
      if (input.name === "cardNumber") {
        const brand = cardBrand(input.value);
        brandOut.textContent = brand ? brand.label : "";
        form.elements.cardCvc.maxLength = brand?.cvc || 3;
      }
      if (input.closest(".field")?.classList.contains("has-error")) showError(input.name, "");
    });
    form.addEventListener("change", (event) => {
      if (event.target.tagName === "SELECT") showError(event.target.name, "");
      if (event.target.name !== "method") return;
      const method = event.target.value;
      form.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== method));
      submitLabel.textContent =
        method === "card" ? `Pagar ${money(amounts.total)}` : method === "pix" ? "Gerar Pix" : "Gerar boleto";
    });
    function showError(name, message) {
      const out = form.querySelector(`[data-error="${name}"]`);
      const input = form.elements[name];
      if (!out || !input) return;
      out.textContent = message;
      input.closest(".field")?.classList.toggle("has-error", !!message);
      input.setAttribute?.("aria-invalid", message ? "true" : "false");
    }
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      const errors = validateCheckout(data);
      form.querySelectorAll("[data-error]").forEach((out) => showError(out.dataset.error, errors[out.dataset.error] || ""));
      const first = Object.keys(errors)[0];
      form.querySelector("[data-form-error]").textContent = first ? "Revise os campos destacados." : "";
      if (first) {
        form.elements[first]?.focus?.();
        return;
      }
      // Ambiente de teste: nada é cobrado nem gravado. Os campos do cartão são apagados já.
      ["cardNumber", "cardName", "cardExpiry", "cardCvc"].forEach((n) => (form.elements[n].value = ""));
      const method = data.method;
      root.querySelector(".checkout-form").outerHTML = `<section class="checkout-result" tabindex="-1"><h2>Pagamento não processado</h2><p>Os dados foram conferidos, mas este é um ambiente de teste: nenhuma cobrança foi feita${method === "card" ? "" : method === "pix" ? ", nenhum código Pix foi gerado" : ", nenhum boleto foi emitido"} e nenhum pedido foi criado.</p><p>Seu carrinho continua salvo.</p><a class="outline-button" href="/bag.html">Voltar ao carrinho</a></section>`;
      root.querySelector(".checkout-result").focus();
    });
  }

  render();
  await catalogReady;
  render();
  window.addEventListener("cart:change", () => {
    // não apaga o que a pessoa já digitou por causa de uma mudança em outra aba
    if (!root.querySelector("#checkout-form")) render();
  });
  root.addEventListener("click", async (event) => {
    if (event.target.closest("[data-retry-catalog]")) {
      const request = loadCatalog(true);
      render();
      await request;
      render();
    }
  });
}
