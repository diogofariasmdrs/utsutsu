import { colors } from "../data/products.js";

// Convert relational PostgreSQL rows into the shape already used by the storefront.
export function mapProduct(row) {
  const variants = (row.variants || []).filter((v) =>
    Object.hasOwn(colors, v.color),
  );
  const availableColors = [...new Set(variants.map((v) => v.color))];
  const sizes = {},
    stockByColor = {},
    variantPrices = {};
  for (const variant of variants) {
    (stockByColor[variant.color] ||= {})[variant.size] = variant.stock;
    (variantPrices[variant.color] ||= {})[variant.size] =
      variant.price_cents ?? row.price_cents;
    sizes[variant.size] = Math.max(sizes[variant.size] || 0, variant.stock);
  }
  const orderedSizes = Object.fromEntries(
    Object.entries(sizes).sort(
      ([a], [b]) =>
        ["P", "M", "G", "GG", "U"].indexOf(a) -
        ["P", "M", "G", "GG", "U"].indexOf(b),
    ),
  );
  const defaultColor = availableColors.includes(row.default_color)
    ? row.default_color
    : availableColors[0];
  const images = row.images && !Array.isArray(row.images) ? row.images : {};
  const displayNames = {
    "jaqueta-akane": "Jaqueta Utsutsu",
    "blusa-akane-manga-longa": "Blusa Utsutsu manga longa",
    "blusa-akane-manga-curta": "Blusa Utsutsu manga curta",
    "moletom-utsutsu-capuz": "Moletom Utsutsu com capuz",
  };
  return {
    id: row.catalog_key || row.id,
    databaseId: row.id,
    name: displayNames[row.slug] || row.name,
    slug: row.slug,
    category: row.category,
    kind: row.kind || "tee",
    images,
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    price: row.price_cents,
    oldPrice: row.old_price_cents,
    defaultColor,
    colors: availableColors,
    sizes: orderedSizes,
    stockByColor,
    variantPrices,
    headline:
      row.headline?.length === 2
        ? row.headline
        : [row.name, "Vista o seu ritmo."],
    description: row.description || "",
    composition: row.composition || "",
    detail: row.detail || row.description || "",
    collection: row.collections?.name?.toUpperCase() === "AKANE" ? "UTSUTSU" : row.collections?.name || "UTSUTSU",
  };
}
export async function fetchCatalog(client) {
  if (!client) throw new Error("CATALOG_NOT_CONFIGURED");
  const { data, error } = await client
    .from("products")
    .select(
      "id,catalog_key,name,slug,category,kind,description,composition,detail,headline,images,gallery,price_cents,old_price_cents,default_color,sort_order,collections(name),variants(color,size,stock,price_cents)",
    )
    .eq("published", true)
    .order("sort_order")
    .order("name");
  if (error) throw error;
  return (data || [])
    .map(mapProduct)
    .filter(
      (p) =>
        p.colors.length &&
        p.colors.every(
          (color) =>
            typeof p.images[color] === "string" && p.images[color].length,
        ),
    );
}
