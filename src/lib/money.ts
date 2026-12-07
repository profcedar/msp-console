// Exact decimal money for the whole demo.
// - Amounts are decimal.js values. A JavaScript number is refused.
// - An unknown amount is its own state. A total that includes one is only a lower bound.
// - A difference with a missing cost is "so far". Only a complete difference is profit.
// - Cents round half away from zero, and only when an amount is shown.

import DecimalBase from "decimal.js";

/** Enough digits for a unit cost multiplied by a large seat count. */
export const Decimal = DecimalBase.clone({ precision: 40, rounding: DecimalBase.ROUND_HALF_UP });
export type Decimal = DecimalBase;

/** A money value: a decimal string ("12.50") or a Decimal. Never a JS number. */
export type MoneyInput = string | DecimalBase;

const DECIMAL_STRING = /^-?\d+(\.\d+)?$/;

export function money(value: MoneyInput): Decimal {
  if (typeof value === "number") throw new TypeError(`Money can't be a JS number (${value}); pass a decimal string.`);
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!DECIMAL_STRING.test(trimmed)) throw new TypeError(`Not a decimal amount: "${value}"`);
    return new Decimal(trimmed);
  }
  return new Decimal(value);
}

export const ZERO = new Decimal(0);

/** Whole cents to dollars. */
export function cents(value: bigint | number): Decimal {
  if (typeof value === "number" && !Number.isInteger(value)) throw new TypeError(`Cents must be whole: ${value}`);
  return new Decimal(value.toString()).div(100);
}

/** A count. Whole numbers may be numbers. Fractional counts (1.5 hours) must be strings. */
export function quantity(value: number | string | DecimalBase): Decimal {
  if (typeof value === "number" && !Number.isInteger(value)) throw new TypeError(`Fractional quantities must be strings: ${value}`);
  if (typeof value === "string" && !DECIMAL_STRING.test(value.trim())) throw new TypeError(`Not a quantity: "${value}"`);
  return new Decimal(value.toString());
}

export const sum = (values: DecimalBase[]): Decimal => values.reduce<Decimal>((left, right) => left.add(right), ZERO);
export const times = (unit: DecimalBase, qty: number | string | DecimalBase): Decimal => new Decimal(unit).mul(quantity(qty));

/** Rounded to cents, half away from zero. */
export const roundCents = (value: DecimalBase): Decimal => new Decimal(value).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

/** Exact value as a plain decimal string, with no exponent. */
export const toDecimalString = (value: DecimalBase): string => new Decimal(value).toFixed();

const THOUSANDS = /\B(?=(\d{3})+(?!\d))/g;

/** "$1,234.56" or "−$12.00", rounded to cents. */
export function formatUsd(value: DecimalBase): string {
  const rounded = roundCents(value);
  const [whole, frac] = rounded.abs().toFixed(2).split(".");
  return `${rounded.isNegative() && !rounded.isZero() ? "−" : ""}$${whole.replace(THOUSANDS, ",")}.${frac}`;
}

export type Amount = { known: true; value: Decimal } | { known: false; reason: string };

export const known = (value: MoneyInput): Amount => ({ known: true, value: money(value) });
export const unknown = (reason: string): Amount => ({ known: false, reason });

/**
 * Sum of amounts. `value` is the sum of the known ones.
 * When any amount is unknown the total is incomplete and `value` is only a lower bound.
 * An all-unknown total has no numeric value.
 */
export type Total = { value: Decimal | null; complete: boolean; unknowns: string[] };

export function total(amounts: Amount[]): Total {
  const values: Decimal[] = [];
  const unknowns: string[] = [];
  for (const amount of amounts) {
    if (amount.known) values.push(amount.value);
    else unknowns.push(amount.reason);
  }
  return { value: values.length ? sum(values) : null, complete: unknowns.length === 0, unknowns };
}

/** Adds totals and keeps every unknown. */
export function combine(...totals: Total[]): Total {
  const values = totals.flatMap((item) => (item.value === null ? [] : [item.value]));
  const unknowns = totals.flatMap((item) => item.unknowns);
  return { value: values.length ? sum(values) : null, complete: unknowns.length === 0, unknowns };
}

export function formatTotal(item: Total): string {
  if (item.value === null) return item.unknowns.length ? "Unknown" : "None";
  if (item.complete) return formatUsd(item.value);
  return `At least ${formatUsd(item.value)} (+${item.unknowns.length} unknown)`;
}

/**
 * Revenue minus cost.
 * - "profit": both sides complete. The only case called profit.
 * - "so far": revenue is complete and some costs are unknown. The real difference is at most `value`.
 * - "unknown": revenue is incomplete, or no cost is known.
 */
export type Difference =
  | { kind: "profit" | "so far"; value: Decimal; margin: Decimal | null }
  | { kind: "unknown"; reason: string };

export function difference(revenue: Total, cost: Total): Difference {
  if (revenue.value === null || !revenue.complete) return { kind: "unknown", reason: "Revenue isn't fully known." };
  if (cost.value === null) return { kind: "unknown", reason: "No cost is known yet." };
  const value = revenue.value.sub(cost.value);
  const margin = revenue.value.isZero() ? null : value.div(revenue.value);
  return cost.complete ? { kind: "profit", value, margin } : { kind: "so far", value, margin };
}

export function formatMargin(value: Decimal | null): string {
  if (value === null) return "—";
  return `${value.mul(100).toFixed(1)}%`;
}

export function formatRatio(value: Decimal | null): string {
  if (value === null) return "—";
  return value.toFixed(2);
}
