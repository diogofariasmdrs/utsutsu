// Limpa o recorte da modelo do hero para o fundo escuro da home.
// 1. Restos do fundo branco ligados à área transparente (ex.: entre os fios do cabelo) somem.
//    Só pixels claros e sem cor; pele (que tem cor) e roupa ficam intactas.
// 2. A borda semitransparente é escurecida para não acender sobre o fundo escuro.
// Original preservado: public/assets/hero-model.webp -> public/assets/hero-model-clean.webp
import sharp from "sharp";
const input = "public/assets/hero-model.webp";
const output = "public/assets/hero-model-clean.webp";
const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const at = (x, y) => (y * w + x) * 4;
const isWhite = (i) => {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  return data[i + 3] > 0 && (r + g + b) / 3 > 150 && max - min < 26;
};
// sementes: pixels brancos encostados no transparente
const seen = new Uint8Array(w * h);
const stack = [];
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    const i = at(x, y);
    if (!isWhite(i)) continue;
    let edge = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || data[at(nx, ny) + 3] < 128) edge = true;
    }
    if (edge) (seen[y * w + x] = 1), stack.push(y * w + x);
  }
let removed = 0;
while (stack.length) {
  const p = stack.pop();
  data[p * 4 + 3] = 0;
  removed++;
  const x = p % w, y = (p / w) | 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
    const n = ny * w + nx;
    if (!seen[n] && isWhite(n * 4)) (seen[n] = 1), stack.push(n);
  }
}
// Desmistura: perto do transparente (e na área do cabelo, onde o branco ficou preso entre os fios)
// um pixel cinza-claro sem cor é fio/tecido escuro misturado com o fundo branco antigo.
// Vira a cor escura com a transparência proporcional: o branco some e o contorno continua.
// áreas onde o branco do fundo antigo ficou preso: cabelo à esquerda do rosto e vão braço/cintura
const BOXES = [
  { x0: 112, y0: 136, x1: 172, y1: 236 },
  { x0: 276, y0: 395, x1: 322, y1: 530 },
];
const DARK = [14, 11, 12];
let fixed = 0;
const alpha0 = new Uint8Array(w * h);
for (let p = 0; p < w * h; p++) alpha0[p] = data[p * 4 + 3];
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    const i = at(x, y), a = data[i + 3];
    if (a === 0) continue;
    if (a < 28) {
      data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
      continue;
    }
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const l = (r + g + b) / 3, d = Math.max(r, g, b) - Math.min(r, g, b);
    if (d >= 26 || l < 45) continue; // tem cor (pele, vinho) ou já é escuro
    let edge = BOXES.some((q) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1);
    for (let dy = -3; dy <= 3 && !edge; dy++)
      for (let dx = -3; dx <= 3; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || alpha0[ny * w + nx] < 60) { edge = true; break; }
      }
    if (!edge) continue;
    const mix = Math.min(1, Math.max(0, (l - 14) / (238 - 14))); // 0 = escuro, 1 = branco
    const na = Math.round(a * (1 - mix));
    data[i] = DARK[0]; data[i + 1] = DARK[1]; data[i + 2] = DARK[2];
    data[i + 3] = na < 28 ? 0 : na;
    fixed++;
  }
// A fresta entre o braço e a cintura (vista de frente) era fundo branco na foto. Recortada,
// ela mostrava o que está atrás (as letras claras de UTSUTSU) como um risco claro.
// Numa foto real ali é sombra: preenche com o preto da roupa, opaco.
const GAP = { x0: 278, y0: 396, x1: 326, y1: 512 };
for (let y = GAP.y0; y <= GAP.y1; y++)
  for (let x = GAP.x0; x <= GAP.x1; x++) {
    const i = at(x, y);
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const gray = Math.max(r, g, b) - Math.min(r, g, b) < 26 && (r + g + b) / 3 > 28; // pontilhado claro
    if (data[i + 3] === 255 && !gray) continue;
    data[i] = 8, data[i + 1] = 7, data[i + 2] = 8, data[i + 3] = 255;
  }
// Triângulo fechado entre a cintura e a mão no bolso: mesmo problema, menor.
// Só pixels não opacos; a borda semitransparente é misturada com o escuro (a pele fica igual).
const POCKET = { x0: 284, y0: 509, x1: 320, y1: 538 };
for (let y = POCKET.y0; y <= POCKET.y1; y++)
  for (let x = POCKET.x0; x <= POCKET.x1; x++) {
    const i = at(x, y);
    const a = data[i + 3] / 255;
    if (a === 1) continue;
    data[i] = Math.round(data[i] * a + 8 * (1 - a));
    data[i + 1] = Math.round(data[i + 1] * a + 7 * (1 - a));
    data[i + 2] = Math.round(data[i + 2] * a + 8 * (1 - a));
    data[i + 3] = 255;
  }
// Acabamento: recolhe a borda 1 px e suaviza. Qualquer fio claro que restou no contorno
// some, e a silhueta fica macia sobre a lua vermelha. Cores não mudam.
const eroded = new Uint8Array(w * h);
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    let m = 255;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        m = Math.min(m, nx < 0 || ny < 0 || nx >= w || ny >= h ? 0 : data[at(nx, ny) + 3]);
      }
    eroded[y * w + x] = m;
  }
const { data: soft, info: softInfo } = await sharp(Buffer.from(eroded), { raw: { width: w, height: h, channels: 1 } })
  .blur(0.8)
  .raw()
  .toBuffer({ resolveWithObject: true });
for (let p = 0; p < w * h; p++) {
  const a = Math.min(data[p * 4 + 3], soft[p * softInfo.channels]);
  data[p * 4 + 3] = a < 12 ? 0 : a;
  if (a < 12) data[p * 4] = data[p * 4 + 1] = data[p * 4 + 2] = 0;
}
await sharp(data, { raw: info }).webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(output);
console.log(`hero: ${removed} px de fundo removidos, ${fixed} px de borda limpos -> ${output}`);
