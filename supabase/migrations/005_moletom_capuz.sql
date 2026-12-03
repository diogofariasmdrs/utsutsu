-- 005: volta o moletom com capuz (uts-102) como peça própria da coleção.
-- Aplicar depois de 004. Renomeia o slug antigo, ajusta nome, categoria, tipo e preço
-- e publica de novo. As variantes (uts-102-moon-*) e pedidos antigos continuam válidos.
BEGIN;

UPDATE public.products
SET slug = 'moletom-utsutsu-capuz',
    name = 'Moletom Utsutsu com capuz',
    category = 'Moletons',
    kind = 'hoodie',
    price_cents = 25000,
    old_price_cents = NULL,
    published = true
WHERE slug = 'jaqueta-akane-capuz';

COMMIT;
