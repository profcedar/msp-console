import { describe, expect, it } from "vitest";
import { packages } from "@/demo/fixtures";
import { daysBetween } from "@/lib/dates";
import { priceOn } from "./pricing";

describe("dated prices", () => {
  const workplace = packages.find((item) => item.id === "workplace")!;

  it("uses the row in effect on that day", () => {
    expect(priceOn(workplace.prices, "2026-08-15")).toBe("84.00");
    expect(priceOn(workplace.prices, "2026-09-30")).toBe("84.00");
    expect(priceOn(workplace.prices, "2026-10-01")).toBe("89.00");
    expect(priceOn(workplace.prices, "2026-12-07")).toBe("89.00");
  });

  it("counts whole days between snapshot dates", () => {
    expect(daysBetween("2026-11-26", "2026-12-07")).toBe(11);
  });
});
