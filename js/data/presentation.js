// Apresentação das peças na página de produto, por slug (vale para o catálogo local e o do Supabase).
//
// spin: fotos reais da peça girando, em ordem. Hoje há só frente, lado e costas; o visualizador
//   passa por elas ao arrastar. Para um giro contínuo, fotografe a peça a cada 10–15° (24–36 fotos),
//   salve em /assets/products/<peça>/spin/01.webp, 02.webp… e liste os caminhos aqui, na ordem.
//   Com menos de 2 fotos o visualizador não é ativado e fica só a galeria.
// details: recortes reais de detalhes (só o que existe em foto; nada inventado).
const akane = "/assets/products/akane";
export const presentation = {
  "jaqueta-akane": {
    spin: [
      `${akane}/jaqueta-frente-fechada.webp`,
      `${akane}/jaqueta-lado-fechada.webp`,
      `${akane}/jaqueta-costas-fechada.webp`,
    ],
    details: [
      { src: `${akane}/details/gola-alta-bolso-peitoral.webp`, label: "Bolso peitoral embutido" },
      { src: `${akane}/details/gola-alta-bolso-manga.webp`, label: "Bolso embutido na manga" },
    ],
    detailNote: "Na separação da manga há um bolso fechado por botão de pressão interno.",
  },
  "blusa-akane-manga-longa": {
    spin: [
      `${akane}/blusa-longa-frente.webp`,
      `${akane}/blusa-longa-lado.webp`,
      `${akane}/blusa-longa-costas.webp`,
    ],
    details: [
      { src: `${akane}/details/gola-alta-bolso-peitoral.webp`, label: "Bolso peitoral embutido" },
      { src: `${akane}/details/gola-alta-bolso-manga.webp`, label: "Bolso embutido na manga" },
    ],
    detailNote: "Os bolsos ficam escondidos nas costuras do recorte diagonal; por fora, só aparece o botão.",
  },
  "moletom-utsutsu-capuz": {
    spin: [`${akane}/jaqueta-capuz-frente.webp`, `${akane}/jaqueta-capuz-costas.webp`],
    details: [
      { src: `${akane}/details/capuz-bolso-peitoral.webp`, label: "Bolso peitoral embutido" },
      { src: `${akane}/details/capuz-bolso-manga.webp`, label: "Bolso embutido na manga" },
    ],
  },
  "blusa-akane-manga-curta": {
    spin: [
      `${akane}/blusa-curta-frente.webp`,
      `${akane}/blusa-curta-lado.webp`,
      `${akane}/blusa-curta-costas.webp`,
    ],
  },
};
export const presentationOf = (product) => presentation[product?.slug] || {};
