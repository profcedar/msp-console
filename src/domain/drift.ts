import { Decimal } from "@/lib/money";
import { daysBetween, formatDay } from "@/lib/dates";
import type { BackupState, Term } from "@/demo/fixtures";

export type Severity = "info" | "warn" | "bad";

export type Finding = {
  clientId: string;
  severity: Severity;
  kind: string;
  subject: string;
  message: string;
};

export type FindingInput = {
  clientId: string;
  users: number;
  deviceCount: number;
  subscriptionQuantity: number;
  invoiceQuantity: string;
  emailObserved: string | null;
  hasEmail: boolean;
  backup: BackupState;
  devicesLinked: boolean;
  ticketsTakenOn: string;
  term: Term;
  renewalOn: string | null;
  modelRatio: string;
  asOf: string;
  staleAfterDays: number;
};

export function findingsFor(input: FindingInput): Finding[] {
  const rows: Finding[] = [];

  if (input.hasEmail && input.emailObserved && new Decimal(input.emailObserved).gt(input.users)) {
    rows.push({
      clientId: input.clientId,
      severity: "warn",
      kind: "unbilled_seats",
      subject: "Email security",
      message: `Email security reports ${input.emailObserved} users. The subscription bills ${input.users}.`,
    });
  }

  if (input.invoiceQuantity !== String(input.subscriptionQuantity)) {
    rows.push({
      clientId: input.clientId,
      severity: "warn",
      kind: "invoice_mismatch",
      subject: "December invoice",
      message: `The December invoice bills ${input.invoiceQuantity}. The subscription quantity is ${input.subscriptionQuantity}.`,
    });
  }

  if (input.users > 0) {
    const ratio = new Decimal(input.deviceCount).div(input.users);
    if (ratio.gt(input.modelRatio)) {
      rows.push({
        clientId: input.clientId,
        severity: "warn",
        kind: "above_model_ratio",
        subject: "Computers per user",
        message: `${input.deviceCount} computers for ${input.users} billed users (${ratio.toFixed(2)}). The model uses ${input.modelRatio}.`,
      });
    }
  }

  if (input.backup.state === "failed") {
    rows.push({
      clientId: input.clientId,
      severity: "bad",
      kind: "sync_failed",
      subject: "Backup",
      message: `The backup connector did not return a current read. Backup cost is unknown. The last good snapshot (${formatDay(input.backup.lastGoodOn)}) is still stored.`,
    });
  }

  if (!input.devicesLinked) {
    rows.push({
      clientId: input.clientId,
      severity: "info",
      kind: "devices_unlinked",
      subject: "Device management",
      message: "No device-management account is linked. Computer counts for this client come from backup.",
    });
  }

  const age = daysBetween(input.ticketsTakenOn, input.asOf);
  if (age > input.staleAfterDays) {
    rows.push({
      clientId: input.clientId,
      severity: "warn",
      kind: "stale_snapshot",
      subject: "Ticketing",
      message: `Ticketing snapshot is ${age} days old (${formatDay(input.ticketsTakenOn)}).`,
    });
  }

  if (input.term === "annual" && input.renewalOn) {
    rows.push({
      clientId: input.clientId,
      severity: "info",
      kind: "renewal_hold",
      subject: "Annual term",
      message: `Annual term renews ${formatDay(input.renewalOn)}. A quantity decrease waits until then.`,
    });
  }

  return rows;
}

const SEVERITY_ORDER: Record<Severity, number> = { bad: 0, warn: 1, info: 2 };

export function sortFindings(rows: Finding[]): Finding[] {
  return [...rows].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.clientId.localeCompare(b.clientId));
}
