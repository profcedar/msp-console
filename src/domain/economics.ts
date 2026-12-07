import {
  type Amount,
  type Decimal,
  type Difference,
  type Total,
  Decimal as DecimalCtor,
  combine,
  difference,
  known,
  money,
  sum,
  times,
  total,
  unknown,
} from "@/lib/money";

export type Bucket = "device" | "user" | "labor" | "other";

export type CostLine = {
  label: string;
  detail: string;
  amount: Amount;
  bucket: Bucket;
};

export type Evaluation = {
  revenue: Total;
  cost: Total;
  difference: Difference;
  lines: CostLine[];
  ratio: Decimal | null;
  deviceCost: Total;
  userCost: Total;
  laborCost: Total;
  breakEvenRatio: Decimal | null;
  breakEvenNote: string;
  targetRatio: Decimal | null;
  targetNote: string;
  marginAtModel: Decimal | null;
};

type Product = { id: string; name: string; basis: "user" | "device"; unitCost: string };

export type EconomicsInput = {
  users: number;
  deviceCount: number;
  components: string[];
  products: Product[];
  emailObserved: string | null;
  backupFailed: boolean;
  invoiceLines: { quantity: string; unitPrice: string }[];
  labor: { description: string; hours: string; rate: string }[];
  answering: string | null;
  modelRatio: string;
  targetMargin: string;
};

function dec(value: number | string): Decimal {
  return new DecimalCtor(String(value));
}

export function minimumShortfall(minimum: string, used: string[]): { used: Decimal; shortfall: Decimal } {
  const usedTotal = sum(used.map((value) => money(value)));
  const gap = money(minimum).sub(usedTotal);
  return { used: usedTotal, shortfall: gap.isNegative() ? new DecimalCtor(0) : gap };
}

export function evaluate(input: EconomicsInput): Evaluation {
  const revenue = total(input.invoiceLines.map((line) => known(times(money(line.unitPrice), line.quantity))));
  const lines: CostLine[] = [];

  for (const id of input.components) {
    const product = input.products.find((item) => item.id === id);
    if (!product) throw new Error(`Unknown product ${id}`);
    if (id === "backup" && input.backupFailed) {
      lines.push({
        label: product.name,
        detail: "Current read failed",
        amount: unknown("Backup read failed, so this cost is unknown."),
        bucket: "device",
      });
      continue;
    }
    const qty =
      product.basis === "device" ? String(input.deviceCount) : id === "email" && input.emailObserved ? input.emailObserved : String(input.users);
    lines.push({
      label: product.name,
      detail: `${qty} × ${product.unitCost}`,
      amount: known(times(money(product.unitCost), qty)),
      bucket: product.basis === "device" ? "device" : "user",
    });
  }

  for (const entry of input.labor) {
    lines.push({
      label: entry.description,
      detail: `${entry.hours} h × ${entry.rate}`,
      amount: known(times(money(entry.rate), entry.hours)),
      bucket: "labor",
    });
  }

  if (input.answering) {
    lines.push({
      label: "After-hours answering",
      detail: "Share of the vendor minimum that this client uses",
      amount: known(input.answering),
      bucket: "other",
    });
  }

  const cost = total(lines.map((line) => line.amount));
  const ratio = input.users > 0 ? dec(input.deviceCount).div(input.users) : null;
  const deviceCost = total(lines.filter((line) => line.bucket === "device").map((line) => line.amount));
  const userCost = total(lines.filter((line) => line.bucket === "user").map((line) => line.amount));
  const laborCost = total(lines.filter((line) => line.bucket === "labor").map((line) => line.amount));
  const nonDevice = total(lines.filter((line) => line.bucket !== "device").map((line) => line.amount));

  const deviceProducts = input.components
    .map((id) => input.products.find((item) => item.id === id))
    .filter((product): product is Product => Boolean(product && product.basis === "device"));
  const backupBlocked = input.backupFailed && input.components.includes("backup");

  let deviceUnit: Decimal | null = null;
  if (!backupBlocked && deviceProducts.length > 0) deviceUnit = sum(deviceProducts.map((product) => money(product.unitCost)));

  let breakEvenRatio: Decimal | null = null;
  let breakEvenNote = "Computers per user where known cost meets invoiced revenue.";
  let targetRatio: Decimal | null = null;
  let targetNote = "Computers per user at the target margin.";
  let marginAtModel: Decimal | null = null;

  if (revenue.value === null || !revenue.complete) {
    breakEvenNote = "Revenue isn't fully known.";
    targetNote = breakEvenNote;
  } else if (!nonDevice.complete || nonDevice.value === null) {
    breakEvenNote = "A non-device cost is unknown.";
    targetNote = breakEvenNote;
  } else if (deviceUnit === null) {
    breakEvenNote = backupBlocked ? "Backup cost is unknown, so the device rate is unknown." : "This package has no per-device cost.";
    targetNote = breakEvenNote;
  } else if (input.users === 0) {
    breakEvenNote = "There are no billed users to divide by.";
    targetNote = breakEvenNote;
  } else if (deviceUnit.isZero()) {
    breakEvenNote = "The per-device rate is zero.";
    targetNote = breakEvenNote;
  } else {
    const spendable = revenue.value.sub(nonDevice.value);
    breakEvenRatio = spendable.isNegative() ? new DecimalCtor(0) : spendable.div(deviceUnit).div(input.users);
    if (spendable.isNegative()) breakEvenNote = "Known non-device costs already exceed revenue.";

    const keep = dec(1).sub(money(input.targetMargin));
    const budget = revenue.value.mul(keep).sub(nonDevice.value);
    if (budget.isNegative()) {
      targetRatio = new DecimalCtor(0);
      targetNote = "Non-device costs already use the margin budget.";
    } else {
      targetRatio = budget.div(deviceUnit).div(input.users);
    }

    const modelDevices = dec(input.users).mul(money(input.modelRatio));
    const modelCost = nonDevice.value.add(deviceUnit.mul(modelDevices));
    const modelDiff = difference(revenue, total([known(toPlain(modelCost))]));
    marginAtModel = modelDiff.kind === "unknown" ? null : modelDiff.margin;
  }

  return {
    revenue,
    cost,
    difference: difference(revenue, cost),
    lines,
    ratio,
    deviceCost,
    userCost,
    laborCost,
    breakEvenRatio,
    breakEvenNote,
    targetRatio,
    targetNote,
    marginAtModel,
  };
}

function toPlain(value: Decimal): string {
  return value.toFixed();
}

/** Company-level rollup. Client totals stay as they are; the minimum shortfall is added once. */
export function rollup(clientCosts: Total[], revenue: Total, shortfall: string): { cost: Total; difference: Difference } {
  const cost = combine(...clientCosts, total([known(shortfall)]));
  return { cost, difference: difference(revenue, cost) };
}
