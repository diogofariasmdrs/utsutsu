// Visualizador da peça por sequência de fotos reais (sem 3D, sem espelhar nem deformar a foto).
// Arrastar na horizontal (mouse ou toque) passa pelas fotos em ordem; clique/toque sem arrastar
// amplia a foto e o ponteiro move a área ampliada; setas do teclado também giram.
// Com menos de 2 fotos não há giro: a foto principal continua com ampliação.

const STEP_MIN = 36; // px de arraste por foto, no mínimo
const TAP = 6; // abaixo disso o gesto é um toque, não um arraste

export function mountViewer(stage, { frames = [], onChange } = {}) {
  const zoom = stage.querySelector(".pv-zoom");
  const layers = [...stage.querySelectorAll(".pv-frame")];
  const still = stage.querySelector(".pv-still");
  const spins = layers.length > 1;
  const loaded = new Set([0]);
  let index = 0,
    showingStill = false,
    zoomed = false,
    drag = null;

  // Pré-carrega a sequência quando o visitante chega perto da foto, sem disputar a carga inicial.
  let preloaded = false;
  function preload() {
    if (preloaded || !spins) return;
    preloaded = true;
    layers.forEach((img, i) => {
      if (!img.getAttribute("src")) img.src = img.dataset.src;
      const done = () => loaded.add(i);
      img.complete ? done() : img.addEventListener("load", done, { once: true });
      img.decode?.().catch(() => {});
    });
  }
  if (spins) {
    stage.addEventListener("pointerenter", preload, { once: true });
    stage.addEventListener("touchstart", preload, { once: true, passive: true });
    (window.requestIdleCallback || ((fn) => setTimeout(fn, 1200)))(preload);
    stage.classList.add("is-spin");
    // Poucas fotos: troca com um fade curto. Sequência longa: troca direta, como num 360.
    stage.style.setProperty("--pv-fade", frames.length > 8 ? "0ms" : "220ms");
  }

  function show(i) {
    if (!spins) return;
    const next = ((i % layers.length) + layers.length) % layers.length;
    if (!loaded.has(next) && layers[next].complete === false) preload();
    index = next;
    layers.forEach((img, n) => {
      img.classList.toggle("is-active", n === index);
      img.alt = n === index ? img.dataset.alt : "";
    });
    hideStill();
    onChange?.(frames[index]);
  }
  function showStill(src, alt) {
    still.src = src;
    still.alt = alt;
    still.hidden = false;
    showingStill = true;
    layers.forEach((img) => img.classList.remove("is-active"));
  }
  function hideStill() {
    if (!showingStill) return;
    still.hidden = true;
    showingStill = false;
  }

  function setZoom(on, event) {
    zoomed = on;
    stage.classList.toggle("is-zoomed", on);
    if (on && event) pan(event);
    if (!on) zoom.style.transformOrigin = "";
  }
  function pan(event) {
    const box = stage.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100));
    const y = Math.min(100, Math.max(0, ((event.clientY - box.top) / box.height) * 100));
    zoom.style.transformOrigin = `${x}% ${y}%`;
  }

  stage.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, start: index, moved: false, id: event.pointerId };
  });
  stage.addEventListener("pointermove", (event) => {
    if (zoomed) {
      if (event.pointerType === "mouse" || drag) pan(event);
      return;
    }
    if (!drag || !spins || showingStill) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < TAP) return;
      // gesto vertical no celular é rolagem da página
      if (Math.abs(event.clientY - drag.y) > Math.abs(dx)) return (drag = null);
      drag.moved = true;
      stage.setPointerCapture?.(drag.id);
      stage.classList.add("is-dragging");
    }
    const step = Math.max(STEP_MIN, stage.clientWidth / (layers.length * 1.5));
    const target = drag.start - Math.round(dx / step);
    if (((target % layers.length) + layers.length) % layers.length !== index) show(target);
  });
  const end = (event) => {
    if (!drag) return;
    const tap = !drag.moved;
    drag = null;
    stage.classList.remove("is-dragging");
    if (tap && event.type === "pointerup") setZoom(!zoomed, event);
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && zoomed) setZoom(false);
  });
  stage.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" && spins) show(index + 1);
    else if (event.key === "ArrowLeft" && spins) show(index - 1);
    else if (event.key === "Escape" && zoomed) setZoom(false);
    else return;
    event.preventDefault();
  });
  // impede o "arrastar imagem" nativo do navegador
  stage.addEventListener("dragstart", (event) => event.preventDefault());

  return {
    /** Mostra uma foto da galeria: se faz parte do giro, vai até ela; senão aparece por cima. */
    select(src, alt) {
      setZoom(false);
      const i = frames.indexOf(src);
      if (spins && i >= 0) show(i);
      else showStill(src, alt);
    },
  };
}

/** HTML do palco. `frames` e `still` já devem vir resolvidos (assetURL) e escapados pelo chamador. */
export function viewerMarkup({ frames, first, alt }) {
  const layers = frames.length > 1 ? frames : [first];
  return `<div class="pv-stage" tabindex="0" aria-label="${alt}. Setas do teclado mostram outros ângulos."><div class="pv-zoom">${layers
    .map(
      (src, i) =>
        `<img class="pv-frame${i ? "" : " is-active"}" ${i ? `data-src="${src}"` : `src="${src}" fetchpriority="high"`} data-alt="${alt}" alt="${i ? "" : alt}" width="600" height="750" draggable="false" data-product-image>`,
    )
    .join("")}<img class="pv-still" hidden alt="" width="600" height="750" draggable="false"></div></div>`;
}
