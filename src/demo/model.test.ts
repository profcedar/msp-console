import { describe, expect, it } from "vitest";
import { formatUsd } from "@/lib/money";
import { billingSummary, clientView, overview } from "./model";

describe("sample month", () => {
  it("bills Acme Dental at a complete profit and Northwind from the observed mailbox count", () => {
    const acme = clientView("acme");
    const northwind = clientView("northwind");
    expect(acme?.differenceLabel).toBe("$512.80");
    expect(acme?.differenceTone).toBe("good");
    expect(acme?.lines.find((line) => line.label === "Email security")?.detail).toBe("12 × 2.40");
    expect(northwind?.differenceLabel).toBe("$1,613.20");
    expect(northwind?.lines.find((line) => line.label === "Email security")?.detail).toBe("24 × 2.40");
    expect(northwind?.findings.map((finding) => finding.kind)).toContain("unbilled_seats");
  });

  it("leaves Brightpath backup unknown and does not call the difference profit", () => {
    const clinic = clientView("brightpath");
    expect(clinic?.lines.find((line) => line.label === "Cloud backup")?.amount).toBe("Unknown");
    expect(clinic?.differenceLabel).toBe("$770.40 so far");
    expect(clinic?.evaluation.difference.kind).toBe("so far");
    expect(clinic?.breakEvenLabel).toBe("—");
  });

  it("keeps the unused minimum as company cost and rolls a lower-bound difference", () => {
    const home = overview();
    const billing = billingSummary();
    expect(home.stats[0]?.value).toBe("$9,870.00");
    expect(billing.minimum.shortfall).toBe("$130.00");
    expect(home.difference.kind).toBe("so far");
    if (home.difference.kind === "unknown") throw new Error("expected a numeric difference");
    const brightpath = clientView("brightpath");
    expect(brightpath?.evaluation.difference.kind).toBe("so far");
    expect(formatUsd(home.difference.value)).toContain("$");
    expect(home.attention.some((item) => item.text.includes("Brightpath Clinic"))).toBe(true);
    expect(home.attention.some((item) => item.text.includes("Cobalt Fitness"))).toBe(true);
  });
});
