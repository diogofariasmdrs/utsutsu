import { writeFile } from "node:fs/promises";
import { products } from "../js/data/products.js";
const text = (value) =>
  value == null ? "NULL" : "'" + String(value).replaceAll("'", "''") + "'";
const json = (value) => text(JSON.stringify(value)) + "::jsonb";
const collectionId =
  "(SELECT id FROM public.collections WHERE slug = 'camemori')";
let sql = `-- Catálogo conceitual inicial. Executar após as migrações 001 e 002.\n-- ON CONFLICT DO NOTHING preserva edições existentes ao reaplicar.\nBEGIN;\n\nINSERT INTO public.collections (name, slug, concept, campaign_url, published)\nVALUES ('CAMEMORI', 'camemori', 'Entre a sombra e o movimento.', '/assets/utsutsu-hero.png', true)\nON CONFLICT (slug) DO NOTHING;\n\n`;
for (const [index, p] of products.entries()) {
  sql += `INSERT INTO public.products\n  (catalog_key, name, slug, category, kind, description, composition, detail, headline, images, gallery, price_cents, old_price_cents, default_color, sort_order, collection_id, published)\nVALUES\n  (${[p.id, p.name, p.slug, p.category, p.kind, p.description, p.composition, p.detail].map(text).join(", ")}, ARRAY[${p.headline.map(text).join(", ")}], ${json(p.images)}, ${json(p.gallery ?? [])}, ${p.price}, ${p.oldPrice ?? "NULL"}, ${text(p.defaultColor)}, ${index}, ${collectionId}, true)\nON CONFLICT (slug) DO NOTHING;\n\n`;
  sql +=
    "INSERT INTO public.variants (product_id, sku, color, size, stock)\nVALUES\n";
  const rows = [];
  for (const color of p.colors)
    for (const [size, stock] of Object.entries(p.sizes))
      rows.push(
        `  ((SELECT id FROM public.products WHERE slug = ${text(p.slug)}), ${text(`${p.id}-${color}-${size}`)}, ${text(color)}, ${text(size)}, ${stock})`,
      );
  sql +=
    rows.join(",\n") +
    "\nON CONFLICT (product_id, color, size) DO NOTHING;\n\n";
}
sql += "COMMIT;\n";
await writeFile(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log("supabase/seed.sql gerado a partir do catálogo local.");
