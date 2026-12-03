export const colors = {
  bone: {
    label: "Bone",
  },
  obsidian: {
    label: "Obsidian",
  },
  moon: {
    label: "Blood Moon",
  },
  ash: {
    label: "Ash",
  },
};
export const products = [
  {
    id: "uts-101",
    slug: "jaqueta-akane",
    name: "Jaqueta Utsutsu",
    category: "Jaquetas",
    kind: "jacket",
    images: { moon: "/assets/products/akane/jaqueta-frente-fechada.webp" },
    gallery: [
      { src: "/assets/products/akane/jaqueta-frente-fechada.webp", label: "Frente (fechada)" },
      { src: "/assets/products/akane/jaqueta-frente-aberta.webp", label: "Frente (aberta)" },
      { src: "/assets/products/akane/jaqueta-lado-fechada.webp", label: "Lado (fechada)" },
      { src: "/assets/products/akane/jaqueta-lado-aberta.webp", label: "Lado (aberta)" },
      { src: "/assets/products/akane/jaqueta-costas-fechada.webp", label: "Costas (fechada)" },
      { src: "/assets/products/akane/jaqueta-costas-aberta.webp", label: "Costas (aberta)" },
    ],
    price: 29990,
    oldPrice: null,
    defaultColor: "moon",
    colors: ["moon"],
    sizes: { P: 4, M: 6, G: 6, GG: 2 },
    headline: ["Uma jaqueta,", "dois jeitos de usar."],
    description:
      "Gola alta, mangas amplas com recorte carmim e bordado de cerejeira nas costas. Pode ser usada aberta ou fechada.",
    composition: "Composição e gramatura a confirmar na produção.",
    detail:
      "Corte solto com ombros caídos, mangas bufantes com punho canelado e fechamento frontal com botões de pressão. Na frente, um pequeno ramo de cerejeira; nas costas, a árvore inteira diante do sol vermelho.",
    collection: "UTSUTSU",
  },
  {
    id: "uts-102",
    slug: "moletom-utsutsu-capuz",
    name: "Moletom Utsutsu com capuz",
    category: "Moletons",
    kind: "hoodie",
    images: { moon: "/assets/products/akane/jaqueta-capuz-frente.webp" },
    gallery: [
      { src: "/assets/products/akane/jaqueta-capuz-frente.webp", label: "Frente" },
      { src: "/assets/products/akane/jaqueta-capuz-costas.webp", label: "Costas" },
    ],
    price: 25000,
    oldPrice: null,
    defaultColor: "moon",
    colors: ["moon"],
    sizes: { P: 3, M: 5, G: 5, GG: 2 },
    headline: ["Capuz alto,", "fecho de lado."],
    description:
      "Moletom com capuz, mangas bufantes bicolores e fecho transversal com botões e nós japoneses.",
    composition: "Composição e gramatura a confirmar na produção.",
    detail:
      "Preto com recortes carmim nos ombros e nas mangas. O fecho cruza o peito em diagonal, com botões e nós de passamanaria, e o bordado de cerejeira acompanha o ombro.",
    collection: "UTSUTSU",
  },
  {
    id: "uts-103",
    slug: "blusa-akane-manga-longa",
    name: "Blusa Utsutsu manga longa",
    category: "Blusas",
    kind: "blouse",
    images: { moon: "/assets/products/akane/blusa-longa-frente.webp" },
    gallery: [
      { src: "/assets/products/akane/blusa-longa-frente.webp", label: "Frente" },
      { src: "/assets/products/akane/blusa-longa-costas.webp", label: "Costas" },
      { src: "/assets/products/akane/blusa-longa-lado.webp", label: "Lado" },
    ],
    price: 24900,
    oldPrice: null,
    defaultColor: "moon",
    colors: ["moon"],
    sizes: { P: 5, M: 8, G: 6, GG: 0 },
    headline: ["Gola alta,", "manga que respira."],
    description:
      "Blusa ajustada na cintura, com gola alta, fecho em diagonal com botões e mangas bufantes.",
    composition: "Composição a confirmar na produção.",
    detail:
      "Raglan bicolor em preto e carmim, punhos canelados e um ramo de cerejeira bordado no ombro. A modelagem marca a cintura e deixa o volume nas mangas.",
    collection: "UTSUTSU",
  },
  {
    id: "uts-104",
    slug: "blusa-akane-manga-curta",
    name: "Blusa Utsutsu manga curta",
    category: "Blusas",
    kind: "blouse",
    images: { moon: "/assets/products/akane/blusa-curta-frente.webp" },
    gallery: [
      { src: "/assets/products/akane/blusa-curta-frente.webp", label: "Frente" },
      { src: "/assets/products/akane/blusa-curta-costas.webp", label: "Costas" },
      { src: "/assets/products/akane/blusa-curta-lado.webp", label: "Lado" },
    ],
    price: 7490,
    oldPrice: null,
    defaultColor: "moon",
    colors: ["moon"],
    sizes: { P: 6, M: 9, G: 7, GG: 3 },
    headline: ["Tradição,", "em versão curta."],
    description:
      "Gola tradicional com fecho em estilo japonês, manga curta e bordado delicado de cerejeira.",
    composition: "Composição a confirmar na produção.",
    detail:
      "Fecho lateral com nós de passamanaria e uma pequena abertura na gola. Laterais em carmim, acabamento com viés e bordado de cerejeira nas costas.",
    collection: "UTSUTSU",
  },
];
export const money = (cents) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    cents / 100,
  );
export const byId = (id) => products.find((p) => p.id === id);
export const stockOf = (product, color, size) =>
  product.stockByColor
    ? product.stockByColor[color]?.[size] || 0
    : product.sizes[size] || 0;
export const priceOf = (product, color, size) =>
  product.variantPrices?.[color]?.[size] ?? product.price;
export const photo = (product, color = product.defaultColor) =>
  product.images[color] || product.images[product.defaultColor];
export const measures = [
  ["P", "58", "70"],
  ["M", "61", "73"],
  ["G", "64", "76"],
  ["GG", "67", "79"],
];
