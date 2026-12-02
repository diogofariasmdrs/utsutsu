// Limpa os recortes das fotos de produto para o fundo escuro da loja.
// 1. Restos opacos do fundo branco original (ex.: vão entre manga e cintura) viram transparentes.
//    Só áreas claras, neutras e grandes; botões e reflexos pequenos ficam intactos.
// 2. A borda semitransparente é escurecida para não acender sobre o fundo escuro.
// Tecido, cores e bordados não mudam. Originais preservados; saída em products/akane/clean/.
import sharp from "sharp";
import { mkdir, readdir, writeFile } from "node:fs/promises";
const folder = "public/assets/products/akane";
const MIN_AREA = 60; // px: menor que isso é botão/reflexo, não fundo
const TARGET = 1600; // px no lado maior das versões publicadas
await mkdir(`${folder}/clean`, { recursive: true });
const manifest = {};

function isBackdrop(d, i) {
  const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
  if (a === 0) return false;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  return (r + g + b) / 3 > 140 && max - min < 40; // claro e sem cor (o fundo era branco/cinza)
}

for (const name of await readdir(folder)) {
  if (!name.endsWith(".webp")) continue;
  const input = `${folder}/${name}`, output = `${folder}/clean/${name}`;
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const seen = new Uint8Array(w * h), remove = new Uint8Array(w * h);
  let removed = 0;
  for (let p = 0; p < w * h; p++) {
    if (seen[p] || !isBackdrop(data, p * 4)) continue;
    const stack = [p], comp = [];
    seen[p] = 1;
    while (stack.length) {
      const q = stack.pop();
      comp.push(q);
      const x = q % w, y = (q / w) | 0;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const n = ny * w + nx;
        if (!seen[n] && isBackdrop(data, n * 4)) {
          seen[n] = 1;
          stack.push(n);
        }
      }
    }
    if (comp.length >= MIN_AREA) for (const q of comp) (remove[q] = 1), removed++;
  }
  // Remove a área de fundo e uma franja de 2 px clara ao redor dela (antialias do branco).
  for (let p = 0; p < w * h; p++) {
    if (!remove[p]) continue;
    data[p * 4 + 3] = 0;
    const x = p % w, y = (p / w) | 0;
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const i = (ny * w + nx) * 4;
        if (remove[ny * w + nx] || data[i + 3] === 0) continue;
        const l = (data[i] + data[i + 1] + data[i + 2]) / 3;
        const max = Math.max(data[i], data[i + 1], data[i + 2]), min = Math.min(data[i], data[i + 1], data[i + 2]);
        // franja clara e sem cor (resto do branco): some; tecido escuro ou vinho fica
        if (l > 38 && max - min < 50) data[i + 3] = 0;
        else if (l > 28) for (let c = 0; c < 3; c++) data[i + c] = Math.round(data[i + c] * 0.6);
      }
  }
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 28) {
      // transparente: zera também a cor (o branco escondido vazaria na ampliação/nitidez)
      data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
    } else if (a < 250) {
      const k = Math.pow(a / 255, 1.5);
      for (let c = 0; c < 3; c++) data[i + c] = Math.round(data[i + c] * k);
    }
  }
  // As fotos originais são pequenas (230–640 px). Ampliamos com Lanczos + nitidez leve até
  // ~1600 px no lado maior: fica mais nítido que a ampliação do navegador, sem mudar cor ou textura.
  // Com fotos originais maiores, o fator cai sozinho para 1 (sem ampliação).
  const scale = Math.min(3, Math.max(1, TARGET / Math.max(w, h)));
  let image = sharp(data, { raw: info });
  if (scale > 1) {
    image = sharp(
      await image.resize(Math.round(w * scale), Math.round(h * scale), { kernel: "lanczos3" }).png().toBuffer(),
    ).sharpen({ sigma: 1.1, m1: 0.6, m2: 2.2 });
  }
  await image.webp({ quality: 90, alphaQuality: 100, effort: 6 }).toFile(output);
  manifest[input.replace("public", "")] = output.replace("public", "");
  if (removed) console.log(`${name}: ${removed} px de fundo removidos`);
}
await writeFile(
  "js/data/clean-manifest.js",
  "// Gerado por npm run images:clean.\nexport const cleanImages = " + JSON.stringify(manifest, null, 2) + ";\n",
);
console.log(`${Object.keys(manifest).length} recortes limpos. Originais preservados.`);
