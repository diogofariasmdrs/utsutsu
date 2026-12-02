-- 004: a loja exibe apenas os três modelos reais da UTSUTSU
-- (Jaqueta Utsutsu, Blusa manga longa, Blusa manga curta).
-- Aplicar depois de seed.sql. Não apaga dados: a peça com capuz fica despublicada
-- e pedidos antigos continuam válidos.
BEGIN;

UPDATE public.products SET published = false
WHERE slug = 'jaqueta-akane-capuz';

UPDATE public.collections SET name = 'UTSUTSU'
WHERE slug = 'camemori';

COMMIT;
