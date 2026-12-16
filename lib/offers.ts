import type { Product, Settings } from "./types";
import { lineTotal } from "./pricing";

export type BundleKind = "full" | "essential";

/** "Pack Essentiel": serum + night cream + mask, with the face scrub offered as a gift. */
export const ESSENTIAL_SLUGS = ["serum-anti-age", "creme-de-nuit-anti-age", "masque-eclat-rose"];
export const NIGHT_CREAM_SLUG = "creme-de-nuit-anti-age";
/** Takes the night cream's place in the pack while it is out of stock (the pack switches back when stock returns). */
export const SUBSTITUTE_SLUG = "huile-seche-moukhalat";

const inStock = (all: Product[], slug: string) => all.some((p) => p.slug === slug && p.stock > 0);

export const essentialSlugs = (all: Product[]) =>
  ESSENTIAL_SLUGS.map((slug) => (slug === NIGHT_CREAM_SLUG && !inStock(all, slug) ? SUBSTITUTE_SLUG : slug));

export const GIFT_SLUG = "gel-gommage-visage";

export const essentialPct = (s: Settings) => Math.max(0, Math.min(50, Number(s.bundle2_discount_pct) || 0));

export const essentialProducts = (all: Product[]) =>
  essentialSlugs(all).map((slug) => all.find((p) => p.slug === slug)).filter((p): p is Product => !!p && p.stock > 0);

export const giftProduct = (all: Product[], s: Settings) =>
  s.gift_enabled ? all.find((p) => p.slug === GIFT_SLUG && p.stock > 0) || null : null;

/** Fixed price of the pack while the dry oil replaces the night cream. When the night cream is back, the percentage in Settings applies again. */
export const ESSENTIAL_PACK_PRICE = 399;

/** Price of each pack line (same order as `list`, gift excluded). Their sum is the pack price. */
export function essentialLineTotals(list: Product[], s: Settings): number[] {
  const full = list.reduce((sum, p) => sum + Number(p.price), 0);
  const fixed = list.some((p) => p.slug === SUBSTITUTE_SLUG) && full > ESSENTIAL_PACK_PRICE;
  if (!fixed) return list.map((p) => lineTotal(p, 1, essentialPct(s)));
  const lines = list.map((p) => Math.round((Number(p.price) * ESSENTIAL_PACK_PRICE) / full));
  const drift = ESSENTIAL_PACK_PRICE - lines.reduce((sum, v) => sum + v, 0);
  lines[lines.indexOf(Math.max(...lines))] += drift;
  return lines;
}

/** Pack total and the real discount percentage to show next to it. */
export function essentialPrice(list: Product[], s: Settings) {
  const full = list.reduce((sum, p) => sum + Number(p.price), 0);
  const total = essentialLineTotals(list, s).reduce((sum, v) => sum + v, 0);
  return { full, total, pct: full ? Math.round((1 - total / full) * 100) : 0 };
}
