# UTSUTSU — CAMEMORI

Versão inicial **0.1.0**. E-commerce de portfólio da marca de streetwear CAMEMORI, com direção editorial escura inspirada na estrutura GAZU.

## Tecnologias e arquitetura
HTML5, CSS3, JavaScript ES6 com módulos e Vite. Supabase JS para autenticação/PostgreSQL; GSAP/ScrollTrigger e Lenis para animações com suporte a movimento reduzido. Sem React, TypeScript ou framework de interface.

- HTML na raiz: 17 páginas independentes.
- js/components: cabeçalho, rodapé e elementos compartilhados.
- js/pages: comportamento das páginas.
- js/services: integração e regras reutilizáveis.
- js/store: catálogo, sessão, sacola e favoritos.
- js/data: produtos locais e conteúdo editorial.
- js/animations: animações opcionais.
- css: estilos organizados por responsabilidade.
- public/assets: imagens e logos preservados.
- supabase: migrações, seed e exemplos SQL.
- tests: autenticação, sessão, catálogo, carrinho, rotas e SQL/RLS.

## Instalação
Use Node.js 22.12+ compatível com Vite 8.

```sh
npm ci
npm run dev -- --port 5174
```

Abra http://127.0.0.1:5174. Não abra por file://.

```sh
npm test
npm run build
npm run preview
```

## Configurar Supabase
Copie .env.example para .env.local. Preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY com a URL e chave pública do seu projeto. Nunca use service_role ou segredos no frontend. Reinicie o Vite; produção exige novo build.

Em banco novo, execute no SQL Editor, nesta ordem: supabase/migrations/001_store.sql, 002_catalog_interface.sql e supabase/seed.sql. Em banco existente, consulte docs/DATABASE_SETUP.txt antes de aplicar. Exemplos CREATE, INSERT INTO, SELECT, UPDATE e DELETE estão em supabase/examples/crud.sql.

Configure e-mail e Google conforme docs/AUTH_SETUP.txt. Retorno: /auth-callback.html. Recuperação: /reset-password.html. RLS protege os dados no banco; o bloqueio de páginas apenas orienta a navegação.

## Funcionalidades e limites
Home editorial, categorias, busca, filtros, produtos com cor/tamanho/estoque, favoritos e sacola persistentes, cupom demonstrativo e revisão da compra. A página da jaqueta Utsutsu também apresenta uma prancha visual com os detalhes de construção fornecidos pela equipe CAMEMORI. Integração real de login, cadastro, Google, recuperação, conta, pedidos e administração pelo SDK oficial.

Sem configuração, a vitrine usa catálogo local e autenticação fica indisponível, sem simular sucesso. Com configuração, consulta o banco e informa falhas. Sacola e favoritos usam localStorage; o SDK gerencia a sessão separadamente.

Checkout demonstrativo: não cobra, não cria pedidos e não reserva estoque. Login real, Google e envio de e-mail ainda exigem configuração e teste no seu Supabase. Próximas etapas: configurar os provedores, revisar fotos/especificações comerciais e integrar pagamento e estoque no servidor.

## Editar
Home: index.html e css/home.css. Conteúdo: js/data/storefront.js. Logo oficial: public/assets/brand/camemori.png.

npm run images:optimize gera WebP mantendo os originais e atualiza o mapa de compatibilidade. As 17 imagens convertidas passaram de 36,2 MB para 1,9 MB. Logos não foram alterados. Fotografias de campanha são conceituais; confirme os direitos antes da divulgação pública.

## Publicação
O projeto é uma aplicação multipágina estática construída com Vite. Para publicar na Vercel, use `npm run build` como comando de build e `dist` como diretório de saída. Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nas variáveis de ambiente da Vercel antes de publicar se quiser ativar Auth e catálogo remoto. Depois, cadastre o domínio `*.vercel.app` em Authentication / URL Configuration no Supabase, incluindo `/auth-callback.html` e `/reset-password.html`. O passo a passo está em GUIA_GITHUB.md.

## GitHub
Veja GUIA_GITHUB.md. A versão anterior permanece em pasta separada. Nenhum commit ou envio ao GitHub foi feito nesta finalização.
