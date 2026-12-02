-- 003: a loja passa a vender apenas blusas e jaquetas (coleção Akane).
-- Não apaga dados: as peças antigas ficam despublicadas e pedidos antigos continuam válidos.
BEGIN;

ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_kind_check;
ALTER TABLE public.products
  ADD CONSTRAINT products_kind_check
  CHECK (kind IN ('tee', 'hoodie', 'trousers', 'tote', 'blouse', 'jacket'));

-- Vistas extras da peça (frente, costas, lado...): lista de objetos {src, label}.
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS gallery jsonb NOT NULL DEFAULT '[]'::jsonb;

UPDATE public.products SET published = false
WHERE kind IN ('tee', 'hoodie', 'trousers', 'tote');

COMMIT;
