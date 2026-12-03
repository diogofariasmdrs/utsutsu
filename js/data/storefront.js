// Conteúdo editorial e avisos editáveis. Publique condições comerciais só após defini-las.
// Fotografias provisórias existentes; substitua os caminhos mantendo o tipo de imagem.
export const storefront = {
  announcement: {
    text: "CAMEMORI — streetwear japonês independente",
    label: "Conheça a marca",
    to: "/about.html",
  },
  hero: { image: "/assets/hero-model-clean.webp?v=3", word: "UTSUTSU" },
  collection: {
    image: "/assets/campaign-back.png",
    subtitle: "Silhuetas livres. Presença que fica.",
    to: "/collections.html",
  },
  categories: [
    { name: "Blusas", text: "O essencial, ampliado." },
    { name: "Jaquetas", text: "Camadas de presença." },
  ],
  benefits: [
    {
      icon: "truck",
      title: "Entrega",
      text: "Consulte as informações de envio.",
      to: "/contact.html#store-policies",
    },
    {
      icon: "return",
      title: "Trocas e devoluções",
      text: "Conheça as orientações da loja.",
      to: "/contact.html#store-policies",
    },
    {
      icon: "quality",
      title: "Em cada detalhe",
      text: "Explore materiais e medidas.",
      to: "/shop.html",
    },
    {
      icon: "lock",
      title: "Sua privacidade",
      text: "Saiba como seus dados são usados.",
      to: "/contact.html#privacy",
    },
  ],
};
