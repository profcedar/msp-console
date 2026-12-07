import { findingsFor, sortFindings, type Finding } from "@/domain/drift";
import { evaluate, minimumShortfall, rollup, type Evaluation } from "@/domain/economics";
import { priceOn } from "@/domain/pricing";
import {
  DEMO_AS_OF,
  DEMO_MONTH,
  MODEL_RATIO,
  STALE_AFTER_DAYS,
  TARGET_MARGIN,
  answering,
  clientById,
  clients,
  connectorMeta,
  devicesFor,
  invoices,
  labor,
  lastRuns,
  packageById,
  packages,
  products,
  tickets,
  vendorMinimum,
  type InvoiceStatus,
  type Priority,
} from "@/demo/fixtures";
import { formatDay, formatMonth } from "@/lib/dates";
import { combine, formatMargin, formatRatio, formatTotal, formatUsd, known, total, type Difference } from "@/lib/money";

export type Tone = "good" | "warn" | "bad" | "info";

export type ClientView = {
  id: string;
  name: string;
  sector: string;
  packageName: string;
  packageUnit: string;
  termLabel: string;
  renewalLabel: string | null;
  users: number;
  deviceCount: number;
  quantity: number;
  invoiceNumber: string;
  invoiceStatus: InvoiceStatus;
  invoiceQuantity: string;
  invoiceIssued: string;
  invoiceDescription: string;
  invoiced: string;
  ratioLabel: string;
  costLabel: string;
  perUserLabel: string;
  deviceCostLabel: string;
  userCostLabel: string;
  differenceLabel: string;
  differenceNote: string | null;
  differenceTone: Tone;
  breakEvenLabel: string;
  breakEvenNote: string;
  targetLabel: string;
  targetNote: string;
  marginAtModelLabel: string;
  openTickets: number;
  reportedBy: string;
  lines: { label: string; detail: string; amount: string; unknown: boolean }[];
  devices: { name: string; kind: string; lastUser: string }[];
  tickets: { id: string; title: string; priority: Priority; status: string; updated: string }[];
  findings: Finding[];
  evaluation: Evaluation;
};

export type Overview = {
  monthLabel: string;
  asOfLabel: string;
  clientCount: number;
  stats: { label: string; value: string; note?: string }[];
  attention: { tone: Tone; text: string; href: string }[];
  connectors: { key: string; label: string; status: string; detail: string }[];
  clients: { id: string; name: string; packageName: string; invoiced: string; difference: string; tone: Tone; openTickets: number }[];
  difference: Difference;
};

function toneFor(diff: Difference): Tone {
  if (diff.kind === "profit") return diff.value.isNegative() ? "bad" : "good";
  if (diff.kind === "so far") return "warn";
  return "warn";
}

function describeDifference(diff: Difference): { label: string; note: string | null; tone: Tone } {
  if (diff.kind === "unknown") return { label: "Can't say yet", note: diff.reason, tone: "warn" };
  if (diff.kind === "so far") return { label: `${formatUsd(diff.value)} so far`, note: "Some costs are unknown, so this is not profit.", tone: "warn" };
  return { label: formatUsd(diff.value), note: `${formatMargin(diff.margin)} margin`, tone: toneFor(diff) };
}

function amountLabel(amount: Evaluation["lines"][number]["amount"]): string {
  return amount.known ? formatUsd(amount.value) : "Unknown";
}

function buildClient(id: string): ClientView {
  const client = clientById(id);
  const pkg = packageById(client.packageId);
  const invoice = invoices.find((item) => item.clientId === id);
  if (!invoice) throw new Error(`Sample client ${id} has no invoice`);
  const deviceCount = devicesFor(id).length;
  const evaluation = evaluate({
    users: client.users,
    deviceCount,
    components: pkg.components,
    products,
    emailObserved: client.emailObserved,
    backupFailed: client.backup.state === "failed",
    invoiceLines: [{ quantity: invoice.quantity, unitPrice: invoice.unitPrice }],
    labor: labor.filter((entry) => entry.clientId === id),
    answering: answering.find((entry) => entry.clientId === id)?.amount ?? null,
    modelRatio: MODEL_RATIO,
    targetMargin: TARGET_MARGIN,
  });
  const findings = findingsFor({
    clientId: id,
    users: client.users,
    deviceCount,
    subscriptionQuantity: client.quantity,
    invoiceQuantity: invoice.quantity,
    emailObserved: client.emailObserved,
    hasEmail: pkg.components.includes("email"),
    backup: client.backup,
    devicesLinked: client.devicesLinked,
    ticketsTakenOn: client.ticketsTakenOn,
    term: client.term,
    renewalOn: client.renewalOn,
    modelRatio: MODEL_RATIO,
    asOf: DEMO_AS_OF,
    staleAfterDays: STALE_AFTER_DAYS,
  });
  const described = describeDifference(evaluation.difference);
  const open = tickets.filter((ticket) => ticket.clientId === id);
  const perUser =
    evaluation.cost.complete && evaluation.cost.value && client.users > 0
      ? formatUsd(evaluation.cost.value.div(client.users))
      : "Unknown";

  return {
    id,
    name: client.name,
    sector: client.sector,
    packageName: pkg.name,
    packageUnit: pkg.unit === "user" ? "per user" : "per computer",
    termLabel: client.term === "annual" ? "Annual" : "Monthly",
    renewalLabel: client.renewalOn ? formatDay(client.renewalOn) : null,
    users: client.users,
    deviceCount,
    quantity: client.quantity,
    invoiceNumber: invoice.number,
    invoiceStatus: invoice.status,
    invoiceQuantity: invoice.quantity,
    invoiceIssued: formatDay(invoice.issuedOn),
    invoiceDescription: invoice.description,
    invoiced: formatTotal(evaluation.revenue),
    ratioLabel: formatRatio(evaluation.ratio),
    costLabel: formatTotal(evaluation.cost),
    perUserLabel: perUser,
    deviceCostLabel: formatTotal(evaluation.deviceCost),
    userCostLabel: formatTotal(evaluation.userCost),
    differenceLabel: described.label,
    differenceNote: described.note,
    differenceTone: described.tone,
    breakEvenLabel: formatRatio(evaluation.breakEvenRatio),
    breakEvenNote: evaluation.breakEvenNote,
    targetLabel: formatRatio(evaluation.targetRatio),
    targetNote: evaluation.targetNote,
    marginAtModelLabel: formatMargin(evaluation.marginAtModel),
    openTickets: open.length,
    reportedBy: client.devicesLinked ? "Device management" : "Backup",
    lines: evaluation.lines.map((line) => ({
      label: line.label,
      detail: line.detail,
      amount: amountLabel(line.amount),
      unknown: !line.amount.known,
    })),
    devices: devicesFor(id).map((device) => ({
      name: device.name,
      kind: device.kind === "server" ? "Server" : "Workstation",
      lastUser: device.lastUser ?? "Not reported",
    })),
    tickets: open.map((ticket) => ({
      id: ticket.id,
      title: ticket.title,
      priority: ticket.priority,
      status: ticket.status === "waiting" ? "Waiting" : "Open",
      updated: formatDay(ticket.updatedOn),
    })),
    findings,
    evaluation,
  };
}

let cache: { clients: ClientView[]; findings: Finding[] } | null = null;

function built() {
  if (!cache) {
    const rows = clients.map((client) => buildClient(client.id));
    const findings = sortFindings(rows.flatMap((row) => row.findings));
    cache = { clients: rows, findings };
  }
  return cache;
}

export function clientViews(): ClientView[] {
  return built().clients;
}

export function clientView(id: string): ClientView | null {
  return built().clients.find((client) => client.id === id) ?? null;
}

export function allFindings(): Finding[] {
  return built().findings;
}

export function overview(): Overview {
  const rows = clientViews();
  const revenue = combine(...rows.map((row) => row.evaluation.revenue));
  const shortfall = minimumShortfall(
    vendorMinimum.minimumMonthly,
    answering.map((entry) => entry.amount),
  );
  const rolled = rollup(
    rows.map((row) => row.evaluation.cost),
    revenue,
    shortfall.shortfall.toFixed(),
  );
  const described = describeDifference(rolled.difference);
  const attention = allFindings()
    .filter((finding) => finding.severity !== "info")
    .map((finding) => {
      const name = rows.find((row) => row.id === finding.clientId)?.name ?? finding.clientId;
      return {
        tone: finding.severity === "bad" ? ("bad" as const) : ("warn" as const),
        text: `${name}: ${finding.message}`,
        href: `/clients/${finding.clientId}`,
      };
    });

  return {
    monthLabel: formatMonth(DEMO_MONTH),
    asOfLabel: formatDay(DEMO_AS_OF),
    clientCount: rows.length,
    difference: rolled.difference,
    stats: [
      { label: "Invoiced", value: formatTotal(revenue), note: formatMonth(DEMO_MONTH) },
      { label: "Client costs", value: formatTotal(combine(...rows.map((row) => row.evaluation.cost))), note: "Lower bound while a read is missing" },
      { label: "Company cost", value: formatUsd(shortfall.shortfall), note: "Unused answering minimum" },
      { label: "Difference", value: described.label, note: described.note ?? undefined },
    ],
    attention,
    connectors: connectorMeta.map((meta) => {
      const run = lastRuns.find((item) => item.connector === meta.key);
      const detail = !run
        ? meta.detail
        : run.accountsFailed
          ? `${run.accountsRead} read, ${run.accountsFailed} failed`
          : `${run.accountsRead} accounts read`;
      return { key: meta.key, label: meta.label, status: run?.status ?? "error", detail };
    }),
    clients: rows.map((row) => ({
      id: row.id,
      name: row.name,
      packageName: row.packageName,
      invoiced: row.invoiced,
      difference: row.differenceLabel,
      tone: row.differenceTone,
      openTickets: row.openTickets,
    })),
  };
}

export function billingSummary() {
  const rows = clientViews();
  const shortfall = minimumShortfall(
    vendorMinimum.minimumMonthly,
    answering.map((entry) => entry.amount),
  );
  return {
    monthLabel: formatMonth(DEMO_MONTH),
    rows: rows.map((row) => ({
      id: row.id,
      name: row.name,
      invoiced: row.invoiced,
      cost: row.costLabel,
      difference: row.differenceLabel,
      tone: row.differenceTone,
      note: row.differenceNote,
    })),
    minimum: {
      label: vendorMinimum.label,
      note: vendorMinimum.note,
      minimum: formatUsd(total([known(vendorMinimum.minimumMonthly)]).value!),
      used: formatUsd(shortfall.used),
      shortfall: formatUsd(shortfall.shortfall),
    },
  };
}

export function deviceRows() {
  return clientViews().map((row) => ({
    id: row.id,
    name: row.name,
    users: row.users,
    devices: row.deviceCount,
    ratio: row.ratioLabel,
    perUser: row.perUserLabel,
    deviceCost: row.deviceCostLabel,
    userCost: row.userCostLabel,
    margin: row.differenceNote && row.differenceTone === "good" ? row.differenceNote : row.differenceLabel,
    marginAtModel: row.marginAtModelLabel,
    breakEven: row.breakEvenLabel,
    target: row.targetLabel,
    over: row.findings.some((finding) => finding.kind === "above_model_ratio"),
  }));
}

export function ticketRows() {
  return clientViews().flatMap((client) =>
    client.tickets.map((ticket) => ({
      ...ticket,
      clientId: client.id,
      clientName: client.name,
    })),
  );
}

export function catalogView() {
  return {
    asOfLabel: formatDay(DEMO_AS_OF),
    modelRatio: MODEL_RATIO,
    targetMargin: formatMargin(total([known(TARGET_MARGIN)]).value),
    products: products.map((product) => ({
      name: product.name,
      basis: product.basis === "user" ? "Per user" : "Per computer",
      unitCost: formatUsd(total([known(product.unitCost)]).value!),
    })),
    packages: packages.map((pkg) => ({
      name: pkg.name,
      unit: pkg.unit === "user" ? "per user / month" : "per computer / month",
      current: formatUsd(total([known(priceOn(pkg.prices, DEMO_AS_OF))]).value!),
      components: pkg.components.map((id) => products.find((product) => product.id === id)?.name ?? id),
      history: pkg.prices.map((price) => ({
        from: formatDay(price.effectiveFrom),
        to: price.effectiveTo ? formatDay(price.effectiveTo) : "open",
        price: formatUsd(total([known(price.price)]).value!),
        current: priceOn(pkg.prices, DEMO_AS_OF) === price.price && (price.effectiveTo === null || price.effectiveTo >= DEMO_AS_OF) && price.effectiveFrom <= DEMO_AS_OF,
      })),
    })),
  };
}

export function syncBoard() {
  return connectorMeta.map((meta) => {
    const run = lastRuns.find((item) => item.connector === meta.key);
    return {
      key: meta.key,
      label: meta.label,
      detail: meta.detail,
      mode: "Mock",
      status: run?.status ?? "error",
      started: run ? run.startedAt.replace("T", " ").replace("Z", " UTC") : "—",
      accountsRead: run?.accountsRead ?? 0,
      accountsFailed: run?.accountsFailed ?? 0,
      failures: run?.failures ?? [],
    };
  });
}

export const demoAssumptions = {
  monthLabel: formatMonth(DEMO_MONTH),
  asOfLabel: formatDay(DEMO_AS_OF),
  modelRatio: MODEL_RATIO,
  targetMarginLabel: "40%",
};
