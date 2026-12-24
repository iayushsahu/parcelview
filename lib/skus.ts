// A product word must not be part of a longer word: "FR-01" matches, "FRAME-01" doesn't
const RAZOR = /(^|[^a-z])(raz[ao]r|rzr|fr)(?![a-z])/i;
const FOLD = /fold/i;

// Product name (as used in the Google Sheet) -> test for its SKU IDs
const SKU_RULES: Record<string, (sku: string) => boolean> = {
  Kitty: sku => /kitty/i.test(sku),
  Razor_Fold: sku => RAZOR.test(sku) && FOLD.test(sku),
  Razor: sku => RAZOR.test(sku) && !FOLD.test(sku),
  Doremon: sku => /doremon/i.test(sku),
  Clay: sku => /(^|[^a-z])clay(?![a-z])/i.test(sku),
  Combo_dc: sku => /combo[-_ ]*dc/i.test(sku)
};

export const PRODUCTS = Object.keys(SKU_RULES);

// No match, or more than one, leaves the SKU unchanged so you can pick at confirmation
export function normalizeSku(value: unknown) {
  const sku = String(value).trim();
  const matches = PRODUCTS.filter(product => SKU_RULES[product](sku));
  return matches.length === 1 ? matches[0] : sku;
}
