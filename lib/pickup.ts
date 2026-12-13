/** "Retrait au centre": the customer collects at the Rosa Alba Beauty centre, pays there and gets a discount. */
export const PICKUP = {
  discountPct: 10,
  orderCity: "Marrakech (retrait au centre)",
  address: "Av. Yacoub El Mansour, résidence Eddahbi N14, 2e étage, appartement 3, Guéliz, Marrakech",
  hoursFr: "Du lundi au samedi, de 10h à 20h",
  hoursAr: "من الإثنين إلى السبت، من 10 صباحا إلى 8 مساء"
};

export const pickupPrice = (amount: number) => Math.round((amount * (100 - PICKUP.discountPct)) / 100);

/** Spreads the pickup discount over the order lines so that their sum equals pickupPrice(sum). */
export function discountLines<T extends { line_total: number }>(lines: T[]): T[] {
  const target = pickupPrice(lines.reduce((s, l) => s + l.line_total, 0));
  const out = lines.map((l) => ({ ...l, line_total: pickupPrice(l.line_total) }));
  const drift = target - out.reduce((s, l) => s + l.line_total, 0);
  if (drift) {
    const biggest = out.reduce((a, b) => (b.line_total > a.line_total ? b : a));
    biggest.line_total += drift;
  }
  return out;
}
