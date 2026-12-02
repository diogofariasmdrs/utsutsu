import { optimizedImages } from "../data/image-manifest.js";
import { cleanImages } from "../data/clean-manifest.js";
export const escapeHTML = (value = "") =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
export function assetURL(value) {
  try {
    const url = new URL(value, location.origin);
    if (url.origin === location.origin) {
      // PNG -> WebP e, para fotos de produto, a cópia sem resto de fundo branco
      const path = optimizedImages[url.pathname] || url.pathname;
      url.pathname = cleanImages[path] || path;
    }
    return ["https:", "http:"].includes(url.protocol)
      ? url.href
      : "";
  } catch {
    return "";
  }
}
export const imageURL = value => escapeHTML(assetURL(value));
export function announce(message) {
  const el = document.querySelector("#toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("is-visible");
  clearTimeout(announce.timer);
  announce.timer = setTimeout(() => el.classList.remove("is-visible"), 4000);
}
export function empty(title, text = "") {
  return `<div class="empty"><h1>${escapeHTML(title)}</h1><p>${escapeHTML(text)}</p><a class="primary" href="/shop.html">Explorar peças</a></div>`;
}
