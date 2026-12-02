-- Catálogo conceitual inicial. Executar após as migrações 001 e 002.
-- ON CONFLICT DO NOTHING preserva edições existentes ao reaplicar.
BEGIN;

INSERT INTO public.collections (name, slug, concept, campaign_url, published)
VALUES ('CAMEMORI', 'camemori', 'Entre a sombra e o movimento.', '/assets/utsutsu-hero.png', true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products
  (catalog_key, name, slug, category, kind, description, composition, detail, headline, images, gallery, price_cents, old_price_cents, default_color, sort_order, collection_id, published)
VALUES
  ('uts-101', 'Jaqueta Akane', 'jaqueta-akane', 'Jaquetas', 'jacket', 'Gola alta, mangas amplas com recorte carmim e bordado de cerejeira nas costas. Pode ser usada aberta ou fechada.', 'Composição e gramatura a confirmar na produção.', 'Corte solto com ombros caídos, mangas bufantes com punho canelado e fechamento frontal com botões de pressão. Na frente, um pequeno ramo de cerejeira; nas costas, a árvore inteira diante do sol vermelho.', ARRAY['Uma jaqueta,', 'dois jeitos de usar.'], '{"moon":"/assets/products/akane/jaqueta-frente-fechada.webp"}'::jsonb, '[{"src":"/assets/products/akane/jaqueta-frente-fechada.webp","label":"Frente (fechada)"},{"src":"/assets/products/akane/jaqueta-frente-aberta.webp","label":"Frente (aberta)"},{"src":"/assets/products/akane/jaqueta-lado-fechada.webp","label":"Lado (fechada)"},{"src":"/assets/products/akane/jaqueta-lado-aberta.webp","label":"Lado (aberta)"},{"src":"/assets/products/akane/jaqueta-costas-fechada.webp","label":"Costas (fechada)"},{"src":"/assets/products/akane/jaqueta-costas-aberta.webp","label":"Costas (aberta)"}]'::jsonb, 38900, NULL, 'moon', 0, (SELECT id FROM public.collections WHERE slug = 'camemori'), true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.variants (product_id, sku, color, size, stock)
VALUES
  ((SELECT id FROM public.products WHERE slug = 'jaqueta-akane'), 'uts-101-moon-P', 'moon', 'P', 4),
  ((SELECT id FROM public.products WHERE slug = 'jaqueta-akane'), 'uts-101-moon-M', 'moon', 'M', 6),
  ((SELECT id FROM public.products WHERE slug = 'jaqueta-akane'), 'uts-101-moon-G', 'moon', 'G', 6),
  ((SELECT id FROM public.products WHERE slug = 'jaqueta-akane'), 'uts-101-moon-GG', 'moon', 'GG', 2)
ON CONFLICT (product_id, color, size) DO NOTHING;

INSERT INTO public.products
  (catalog_key, name, slug, category, kind, description, composition, detail, headline, images, gallery, price_cents, old_price_cents, default_color, sort_order, collection_id, published)
VALUES
  ('uts-102', 'Jaqueta Akane Capuz', 'jaqueta-akane-capuz', 'Jaquetas', 'jacket', 'Moletom com capuz, mangas bufantes bicolores e fecho transversal com botões e nós japoneses.', 'Composição e gramatura a confirmar na produção.', 'Preto com recortes carmim nos ombros e nas mangas. O fecho cruza o peito em diagonal, com botões e nós de passamanaria, e o bordado de cerejeira acompanha o ombro.', ARRAY['Capuz alto,', 'fecho de lado.'], '{"moon":"/assets/products/akane/jaqueta-capuz-frente.webp"}'::jsonb, '[{"src":"/assets/products/akane/jaqueta-capuz-frente.webp","label":"Frente"},{"src":"/assets/products/akane/jaqueta-capuz-costas.webp","label":"Costas"}]'::jsonb, 36900, NULL, 'moon', 1, (SELECT id FROM public.collections WHERE slug = 'camemori'), true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.variants (product_id, sku, color, size, stock)
VALUES
  ((SELECT id FROM public.products WHERE slug = 'jaqueta-akane-capuz'), 'uts-102-moon-P', 'moon', 'P', 3),
  ((SELECT id FROM public.products WHERE slug = 'jaqueta-akane-capuz'), 'uts-102-moon-M', 'moon', 'M', 5),
  ((SELECT id FROM public.products WHERE slug = 'jaqueta-akane-capuz'), 'uts-102-moon-G', 'moon', 'G', 5),
  ((SELECT id FROM public.products WHERE slug = 'jaqueta-akane-capuz'), 'uts-102-moon-GG', 'moon', 'GG', 2)
ON CONFLICT (product_id, color, size) DO NOTHING;

INSERT INTO public.products
  (catalog_key, name, slug, category, kind, description, composition, detail, headline, images, gallery, price_cents, old_price_cents, default_color, sort_order, collection_id, published)
VALUES
  ('uts-103', 'Blusa Akane Manga Longa', 'blusa-akane-manga-longa', 'Blusas', 'blouse', 'Blusa ajustada na cintura, com gola alta, fecho em diagonal com botões e mangas bufantes.', 'Composição a confirmar na produção.', 'Raglan bicolor em preto e carmim, punhos canelados e um ramo de cerejeira bordado no ombro. A modelagem marca a cintura e deixa o volume nas mangas.', ARRAY['Gola alta,', 'manga que respira.'], '{"moon":"/assets/products/akane/blusa-longa-frente.webp"}'::jsonb, '[{"src":"/assets/products/akane/blusa-longa-frente.webp","label":"Frente"},{"src":"/assets/products/akane/blusa-longa-costas.webp","label":"Costas"},{"src":"/assets/products/akane/blusa-longa-lado.webp","label":"Lado"}]'::jsonb, 24900, NULL, 'moon', 2, (SELECT id FROM public.collections WHERE slug = 'camemori'), true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.variants (product_id, sku, color, size, stock)
VALUES
  ((SELECT id FROM public.products WHERE slug = 'blusa-akane-manga-longa'), 'uts-103-moon-P', 'moon', 'P', 5),
  ((SELECT id FROM public.products WHERE slug = 'blusa-akane-manga-longa'), 'uts-103-moon-M', 'moon', 'M', 8),
  ((SELECT id FROM public.products WHERE slug = 'blusa-akane-manga-longa'), 'uts-103-moon-G', 'moon', 'G', 6),
  ((SELECT id FROM public.products WHERE slug = 'blusa-akane-manga-longa'), 'uts-103-moon-GG', 'moon', 'GG', 2)
ON CONFLICT (product_id, color, size) DO NOTHING;

INSERT INTO public.products
  (catalog_key, name, slug, category, kind, description, composition, detail, headline, images, gallery, price_cents, old_price_cents, default_color, sort_order, collection_id, published)
VALUES
  ('uts-104', 'Blusa Akane Manga Curta', 'blusa-akane-manga-curta', 'Blusas', 'blouse', 'Gola tradicional com fecho em estilo japonês, manga curta e bordado delicado de cerejeira.', 'Composição a confirmar na produção.', 'Fecho lateral com nós de passamanaria e uma pequena abertura na gola. Laterais em carmim, acabamento com viés e bordado de cerejeira nas costas.', ARRAY['Tradição,', 'em versão curta.'], '{"moon":"/assets/products/akane/blusa-curta-frente.webp"}'::jsonb, '[{"src":"/assets/products/akane/blusa-curta-frente.webp","label":"Frente"},{"src":"/assets/products/akane/blusa-curta-costas.webp","label":"Costas"},{"src":"/assets/products/akane/blusa-curta-lado.webp","label":"Lado"}]'::jsonb, 19900, NULL, 'moon', 3, (SELECT id FROM public.collections WHERE slug = 'camemori'), true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.variants (product_id, sku, color, size, stock)
VALUES
  ((SELECT id FROM public.products WHERE slug = 'blusa-akane-manga-curta'), 'uts-104-moon-P', 'moon', 'P', 6),
  ((SELECT id FROM public.products WHERE slug = 'blusa-akane-manga-curta'), 'uts-104-moon-M', 'moon', 'M', 9),
  ((SELECT id FROM public.products WHERE slug = 'blusa-akane-manga-curta'), 'uts-104-moon-G', 'moon', 'G', 7),
  ((SELECT id FROM public.products WHERE slug = 'blusa-akane-manga-curta'), 'uts-104-moon-GG', 'moon', 'GG', 3)
ON CONFLICT (product_id, color, size) DO NOTHING;

COMMIT;
