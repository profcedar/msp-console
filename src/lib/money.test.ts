import { describe, expect, it } from "vitest";
import {
  cents,
  combine,
  difference,
  formatTotal,
  formatUsd,
  known,
  money,
  quantity,
  roundCents,
  sum,
  times,
  toDecimalString,
  total,
  unknown,
} from "./money";

describe("exact decimals", () => {
  it("adds without float error", () => {
    expect(toDecimalString(sum([money("0.10"), money("0.20")]))).toBe("0.3");
    expect(toDecimalString(times(money("4.20"), 18))).toBe("75.6");
  });

  it("refuses JS numbers for money and fractional numbers for quantities", () => {
    expect(() => money(1.5 as unknown as string)).toThrow("can't be a JS number");
    expect(() => money("12,50")).toThrow("Not a decimal amount");
    expect(() => quantity(2.5)).toThrow("must be strings");
    expect(toDecimalString(quantity("2.5"))).toBe("2.5");
    expect(() => cents(10.5)).toThrow("whole");
    expect(toDecimalString(cents(40380))).toBe("403.8");
    expect(toDecimalString(cents(BigInt(1)))).toBe("0.01");
  });

  it("rounds half away from zero to cents, only when asked", () => {
    expect(toDecimalString(roundCents(money("10.125")))).toBe("10.13");
    expect(toDecimalString(roundCents(money("-0.125")))).toBe("-0.13");
    expect(formatUsd(money("1234.5"))).toBe("$1,234.50");
    expect(formatUsd(money("-12"))).toBe("−$12.00");
    expect(formatUsd(money("-0.001"))).toBe("$0.00");
  });
});

describe("unknown is never zero", () => {
  it("keeps unknowns out of the sum and marks the total incomplete", () => {
    const item = total([known("40.00"), unknown("Backup statement not in yet")]);
    expect(toDecimalString(item.value!)).toBe("40");
    expect(item.complete).toBe(false);
    expect(formatTotal(item)).toBe("At least $40.00 (+1 unknown)");
  });

  it("an all-unknown total has no value at all", () => {
    const item = total([unknown("a"), unknown("b")]);
    expect(item.value).toBeNull();
    expect(formatTotal(item)).toBe("Unknown");
    expect(formatTotal(total([]))).toBe("None");
  });

  it("combining totals keeps every unknown", () => {
    const item = combine(total([known("10")]), total([unknown("x")]), total([known("5"), unknown("y")]));
    expect(toDecimalString(item.value!)).toBe("15");
    expect(item.unknowns).toEqual(["x", "y"]);
  });
});

describe("difference", () => {
  const revenue = total([known("1000.00")]);

  it("is profit only when every cost is known", () => {
    const result = difference(revenue, total([known("400"), known("100")]));
    expect(result).toMatchObject({ kind: "profit" });
    if (result.kind === "unknown") throw new Error("expected a numeric difference");
    expect(toDecimalString(result.value)).toBe("500");
    expect(result.margin!.toFixed(4)).toBe("0.5000");
  });

  it("is so far when some costs are unknown", () => {
    expect(difference(revenue, total([known("400"), unknown("Backup cost")]))).toMatchObject({ kind: "so far" });
  });

  it("can't be worked out without full revenue or any known cost", () => {
    expect(difference(total([known("10"), unknown("Invoice missing")]), total([known("1")]))).toMatchObject({ kind: "unknown" });
    expect(difference(revenue, total([unknown("everything")]))).toMatchObject({ kind: "unknown" });
  });
});
