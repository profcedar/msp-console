export type PriceRow = { effectiveFrom: string; effectiveTo: string | null; price: string };

/** Price in effect on a calendar day. `effectiveTo` is inclusive. */
export function priceOn(prices: PriceRow[], day: string): string {
  const row = prices.find((price) => price.effectiveFrom <= day && (price.effectiveTo === null || price.effectiveTo >= day));
  if (!row) throw new Error(`No price in effect on ${day}`);
  return row.price;
}
