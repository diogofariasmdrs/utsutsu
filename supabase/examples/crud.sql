-- EXEMPLOS POSTGRESQL / UTSUTSU
-- Executar no SQL Editor do Supabase como administrador do banco.
-- SELECT não muda dados. Os exercícios de escrita abaixo são revertidos.

-- 1. SELECT: catálogo publicado e preço em reais.
SELECT name, slug, price_cents / 100.0 AS preco_reais
FROM public.products
WHERE published = true
ORDER BY sort_order, name;

-- 2. SELECT com JOIN: estoque por cor e tamanho.
SELECT p.name, v.sku, v.color, v.size, v.stock
FROM public.products AS p
JOIN public.variants AS v ON v.product_id = p.id
ORDER BY p.name, v.color, v.size;

-- 3. CREATE TABLE, INSERT INTO, UPDATE e DELETE em uma tabela temporária.
-- Não altera as tabelas da loja. Pode executar este bloco inteiro para aprender.
BEGIN;
CREATE TEMP TABLE exercicio_utsutsu (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL,
  preco_centavos integer NOT NULL CHECK (preco_centavos >= 0)
);
INSERT INTO exercicio_utsutsu (nome, preco_centavos)
VALUES ('Camiseta de exercício', 18900);
SELECT * FROM exercicio_utsutsu;
UPDATE exercicio_utsutsu SET preco_centavos = 19900 WHERE id = 1;
SELECT * FROM exercicio_utsutsu;
DELETE FROM exercicio_utsutsu WHERE id = 1;
SELECT * FROM exercicio_utsutsu;
ROLLBACK;

-- 4. UPDATE real no catálogo, com conferência e reversão neste exemplo.
BEGIN;
UPDATE public.products
SET price_cents = 19900
WHERE slug = 'jaqueta-akane'
RETURNING name, price_cents;
-- Troque ROLLBACK por COMMIT somente se desejar gravar esta alteração.
ROLLBACK;

-- 5. Atualizar só o estoque de uma combinação, sem afetar as outras.
BEGIN;
UPDATE public.variants
SET stock = 10
WHERE product_id = (SELECT id FROM public.products WHERE slug = 'jaqueta-akane')
  AND color = 'moon'
  AND size = 'M'
RETURNING sku, stock;
ROLLBACK;

-- 6. Despublicar mantém o registro, mas retira a peça da loja após atualizar a página.
BEGIN;
UPDATE public.products SET published = false WHERE slug = 'jaqueta-akane-capuz';
ROLLBACK;

-- 7. DELETE específico: apenas uma variante. O exemplo é revertido.
BEGIN;
DELETE FROM public.variants
WHERE product_id = (SELECT id FROM public.products WHERE slug = 'jaqueta-akane')
  AND color = 'moon' AND size = 'GG'
RETURNING sku;
ROLLBACK;

-- Para cadastrar peças reais, veja os INSERTs de seed.sql e troque os dados.
-- Toda peça precisa de images por cor e de variantes com color, size e stock.
-- DELETE em products também remove suas variantes/favoritos (ON DELETE CASCADE).
-- Não apague auth.users por exercício: login e senhas pertencem ao Supabase Auth.
