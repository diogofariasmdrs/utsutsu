-- 002: conecta o catálogo PostgreSQL ao formato visual existente.
-- Aplicar depois de 001_store.sql. Acrescenta campos; não apaga dados.
BEGIN;

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS catalog_key text,
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'tee'
    CHECK (kind IN ('tee', 'hoodie', 'trousers', 'tote')),
  ADD COLUMN IF NOT EXISTS default_color text NOT NULL DEFAULT 'bone'
    CHECK (default_color IN ('bone', 'obsidian', 'moon', 'ash')),
  ADD COLUMN IF NOT EXISTS headline text[] NOT NULL DEFAULT ARRAY['Vista o seu ritmo.', 'Esteja presente.']
    CHECK (cardinality(headline) = 2),
  ADD COLUMN IF NOT EXISTS detail text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;

-- Objeto JSON: cada cor aponta para uma imagem PNG ou URL pública.
ALTER TABLE public.products ALTER COLUMN images SET DEFAULT '{}'::jsonb;
CREATE UNIQUE INDEX IF NOT EXISTS products_catalog_key_unique ON public.products(catalog_key);
CREATE INDEX IF NOT EXISTS products_collection_idx ON public.products(collection_id);
CREATE INDEX IF NOT EXISTS orders_user_created_idx ON public.orders(user_id, created_at DESC);

-- Privilégios da API, sempre limitados pelas políticas RLS da migração 001.
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.collections, public.products, public.variants TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.collections, public.products, public.variants TO authenticated;
REVOKE ALL ON public.orders FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.orders FROM authenticated;
GRANT SELECT ON public.orders TO authenticated;
REVOKE ALL ON public.favorites FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.favorites TO authenticated;
-- admin_roles continua inacessível pela API: promoção administrativa só por SQL confiável.

COMMIT;
