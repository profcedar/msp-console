// Fictional sample month. Every company, invoice, and external id is made up.

export const DEMO_AS_OF = "2026-12-07";
export const DEMO_MONTH = "2026-12";
export const MODEL_RATIO = "1.25";
export const TARGET_MARGIN = "0.40";
export const STALE_AFTER_DAYS = 7;

export type Basis = "user" | "device";
export type Term = "monthly" | "annual";
export type Priority = "low" | "normal" | "high" | "urgent";
export type TicketStatus = "open" | "waiting";
export type InvoiceStatus = "paid" | "open";
export type DeviceKind = "workstation" | "server";
export type RunStatus = "complete" | "partial" | "error";

export type Product = { id: string; name: string; basis: Basis; unitCost: string };
export type PriceRow = { effectiveFrom: string; effectiveTo: string | null; price: string };
export type Package = { id: string; name: string; unit: Basis; prices: PriceRow[]; components: string[] };

export type BackupState =
  | { state: "ok"; takenOn: string }
  | { state: "failed"; lastGoodOn: string }
  | { state: "not_included" };

export type Client = {
  id: string;
  name: string;
  sector: string;
  packageId: string;
  quantity: number;
  users: number;
  term: Term;
  renewalOn: string | null;
  emailObserved: string | null;
  backup: BackupState;
  devicesLinked: boolean;
  devicesTakenOn: string | null;
  ticketsTakenOn: string;
};

export type Device = {
  id: string;
  clientId: string;
  name: string;
  kind: DeviceKind;
  lastUser: string | null;
};

export type Ticket = {
  id: string;
  clientId: string;
  title: string;
  priority: Priority;
  status: TicketStatus;
  updatedOn: string;
};

export type Invoice = {
  id: string;
  clientId: string;
  number: string;
  status: InvoiceStatus;
  issuedOn: string;
  quantity: string;
  unitPrice: string;
  description: string;
};

export type Labor = { clientId: string; description: string; hours: string; rate: string };

export type Snapshot = {
  connector: string;
  clientId: string;
  takenOn: string;
  metrics: { metric: string; quantity: string }[];
};

export const products: Product[] = [
  { id: "rmm", name: "Workstation agent", basis: "device", unitCost: "4.20" },
  { id: "endpoint", name: "Endpoint protection", basis: "device", unitCost: "6.10" },
  { id: "email", name: "Email security", basis: "user", unitCost: "2.40" },
  { id: "backup", name: "Cloud backup", basis: "device", unitCost: "9.50" },
];

export const packages: Package[] = [
  {
    id: "workplace",
    name: "Workplace",
    unit: "user",
    prices: [
      { effectiveFrom: "2026-01-01", effectiveTo: "2026-09-30", price: "84.00" },
      { effectiveFrom: "2026-10-01", effectiveTo: null, price: "89.00" },
    ],
    components: ["rmm", "endpoint", "email"],
  },
  {
    id: "workplace-backup",
    name: "Workplace + Backup",
    unit: "user",
    prices: [{ effectiveFrom: "2026-01-01", effectiveTo: null, price: "109.00" }],
    components: ["rmm", "endpoint", "email", "backup"],
  },
  {
    id: "backup-only",
    name: "Backup only",
    unit: "device",
    prices: [{ effectiveFrom: "2026-01-01", effectiveTo: null, price: "18.00" }],
    components: ["backup"],
  },
];

export const clients: Client[] = [
  {
    id: "acme",
    name: "Acme Dental",
    sector: "Healthcare",
    packageId: "workplace-backup",
    quantity: 12,
    users: 12,
    term: "monthly",
    renewalOn: null,
    emailObserved: "12",
    backup: { state: "ok", takenOn: "2026-12-07" },
    devicesLinked: true,
    devicesTakenOn: "2026-12-07",
    ticketsTakenOn: "2026-12-07",
  },
  {
    id: "northwind",
    name: "Northwind Library",
    sector: "Education",
    packageId: "workplace",
    quantity: 22,
    users: 22,
    term: "monthly",
    renewalOn: null,
    emailObserved: "24",
    backup: { state: "not_included" },
    devicesLinked: true,
    devicesTakenOn: "2026-12-07",
    ticketsTakenOn: "2026-12-07",
  },
  {
    id: "brightpath",
    name: "Brightpath Clinic",
    sector: "Healthcare",
    packageId: "workplace-backup",
    quantity: 8,
    users: 8,
    term: "monthly",
    renewalOn: null,
    emailObserved: "8",
    backup: { state: "failed", lastGoodOn: "2026-12-01" },
    devicesLinked: true,
    devicesTakenOn: "2026-12-07",
    ticketsTakenOn: "2026-12-07",
  },
  {
    id: "paperplane",
    name: "Paperplane Legal",
    sector: "Professional services",
    packageId: "workplace",
    quantity: 15,
    users: 15,
    term: "annual",
    renewalOn: "2027-03-01",
    emailObserved: "15",
    backup: { state: "not_included" },
    devicesLinked: true,
    devicesTakenOn: "2026-12-07",
    ticketsTakenOn: "2026-12-07",
  },
  {
    id: "cobalt",
    name: "Cobalt Fitness",
    sector: "Recreation",
    packageId: "workplace-backup",
    quantity: 30,
    users: 30,
    term: "monthly",
    renewalOn: null,
    emailObserved: "30",
    backup: { state: "ok", takenOn: "2026-12-07" },
    devicesLinked: true,
    devicesTakenOn: "2026-12-07",
    ticketsTakenOn: "2026-11-26",
  },
  {
    id: "lumen",
    name: "Lumen Accounting",
    sector: "Professional services",
    packageId: "backup-only",
    quantity: 6,
    users: 6,
    term: "monthly",
    renewalOn: null,
    emailObserved: null,
    backup: { state: "ok", takenOn: "2026-12-07" },
    devicesLinked: false,
    devicesTakenOn: null,
    ticketsTakenOn: "2026-12-07",
  },
  {
    id: "starling",
    name: "Starling Veterinary",
    sector: "Healthcare",
    packageId: "workplace",
    quantity: 9,
    users: 9,
    term: "monthly",
    renewalOn: null,
    emailObserved: "9",
    backup: { state: "not_included" },
    devicesLinked: true,
    devicesTakenOn: "2026-12-07",
    ticketsTakenOn: "2026-12-07",
  },
  {
    id: "maple",
    name: "Maple Street Bakery",
    sector: "Food",
    packageId: "workplace-backup",
    quantity: 4,
    users: 4,
    term: "monthly",
    renewalOn: null,
    emailObserved: "4",
    backup: { state: "ok", takenOn: "2026-12-07" },
    devicesLinked: true,
    devicesTakenOn: "2026-12-07",
    ticketsTakenOn: "2026-12-07",
  },
];

type NamedDevice = { index: number; name?: string; kind?: DeviceKind; lastUser?: string | null };

function computers(clientId: string, prefix: string, count: number, named: NamedDevice[] = []): Device[] {
  return Array.from({ length: count }, (_, index) => {
    const number = index + 1;
    const extra = named.find((item) => item.index === index);
    const lastUser =
      extra && "lastUser" in extra ? extra.lastUser ?? null : `${prefix.toLowerCase()}\\user${String(number).padStart(2, "0")}`;
    return {
      id: `${clientId}-d${number}`,
      clientId,
      name: extra?.name ?? `${prefix}-${String(number).padStart(2, "0")}`,
      kind: extra?.kind ?? "workstation",
      lastUser,
    };
  });
}

export const devices: Device[] = [
  ...computers("acme", "ACM", 18, [
    { index: 0, name: "ACM-DESK", lastUser: "acme\\user01" },
    { index: 1, name: "ACM-LAPTOP", lastUser: "acme\\user01" },
    { index: 2, name: "ACM-CHAIR", lastUser: "acme\\user01" },
    { index: 3, name: "ACM-FRONT", lastUser: null },
  ]),
  ...computers("northwind", "NWL", 24),
  ...computers("brightpath", "BPC", 8),
  ...computers("paperplane", "PPL", 16),
  ...computers("cobalt", "CBF", 34),
  ...computers("lumen", "LMA", 6),
  ...computers("starling", "STV", 10),
  ...computers("maple", "MAP", 5, [
    { index: 0, name: "MAP-COUNTER" },
    { index: 1, name: "MAP-OFFICE" },
    { index: 2, name: "MAP-BAKE-1", lastUser: "map\\user02" },
    { index: 3, name: "MAP-BAKE-2", lastUser: "map\\user02" },
    { index: 4, name: "MAP-SERVER", kind: "server", lastUser: null },
  ]),
];

export const tickets: Ticket[] = [
  { id: "T-1044", clientId: "acme", title: "New hire needs a laptop", priority: "normal", status: "open", updatedOn: "2026-12-06" },
  { id: "T-1048", clientId: "acme", title: "Front desk printer is offline", priority: "low", status: "waiting", updatedOn: "2026-12-07" },
  { id: "T-1102", clientId: "northwind", title: "Catalog search is slow", priority: "high", status: "open", updatedOn: "2026-12-07" },
  { id: "T-1210", clientId: "brightpath", title: "After-hours greeting is outdated", priority: "normal", status: "open", updatedOn: "2026-12-05" },
  { id: "T-1288", clientId: "paperplane", title: "Shared mailbox for the front office", priority: "low", status: "open", updatedOn: "2026-12-04" },
  { id: "T-1419", clientId: "cobalt", title: "Door reader at the studio entrance", priority: "urgent", status: "open", updatedOn: "2026-11-26" },
  { id: "T-1604", clientId: "maple", title: "Kitchen wireless keeps dropping", priority: "low", status: "open", updatedOn: "2026-12-03" },
];

export const invoices: Invoice[] = [
  { id: "inv-acme", clientId: "acme", number: "ACM-1042", status: "paid", issuedOn: "2026-12-01", quantity: "12", unitPrice: "109.00", description: "Workplace + Backup" },
  { id: "inv-northwind", clientId: "northwind", number: "NWL-2210", status: "paid", issuedOn: "2026-12-01", quantity: "22", unitPrice: "89.00", description: "Workplace" },
  { id: "inv-brightpath", clientId: "brightpath", number: "BPC-1188", status: "open", issuedOn: "2026-12-01", quantity: "8", unitPrice: "109.00", description: "Workplace + Backup" },
  { id: "inv-paperplane", clientId: "paperplane", number: "PPL-3301", status: "paid", issuedOn: "2026-12-01", quantity: "15", unitPrice: "89.00", description: "Workplace" },
  { id: "inv-cobalt", clientId: "cobalt", number: "CBF-4419", status: "open", issuedOn: "2026-12-01", quantity: "28", unitPrice: "109.00", description: "Workplace + Backup" },
  { id: "inv-lumen", clientId: "lumen", number: "LMA-0904", status: "paid", issuedOn: "2026-12-01", quantity: "6", unitPrice: "18.00", description: "Backup only" },
  { id: "inv-starling", clientId: "starling", number: "STV-1502", status: "paid", issuedOn: "2026-12-01", quantity: "9", unitPrice: "89.00", description: "Workplace" },
  { id: "inv-maple", clientId: "maple", number: "MSB-0777", status: "paid", issuedOn: "2026-12-01", quantity: "4", unitPrice: "109.00", description: "Workplace + Backup" },
];

export const labor: Labor[] = [
  { clientId: "acme", description: "New-hire workstation setup", hours: "4.5", rate: "80.00" },
];

export const answering: { clientId: string; amount: string }[] = [
  { clientId: "acme", amount: "50.00" },
  { clientId: "northwind", amount: "40.00" },
];

export const vendorMinimum = {
  label: "After-hours answering",
  minimumMonthly: "220.00",
  note: "What the practice pays above the client share stays a company cost. It is not spread back onto clients.",
};

/** Last good backup read. A failed run must leave this in place. */
export const priorSnapshots: Snapshot[] = [
  {
    connector: "backup",
    clientId: "brightpath",
    takenOn: "2026-12-01",
    metrics: [{ metric: "backup_devices", quantity: "8" }],
  },
];

export type StoredRun = {
  connector: string;
  status: RunStatus;
  startedAt: string;
  accountsRead: number;
  accountsFailed: number;
  failures: { externalId: string; error: string }[];
};

export const lastRuns: StoredRun[] = [
  { connector: "billing", status: "complete", startedAt: "2026-12-07T07:00:00Z", accountsRead: 8, accountsFailed: 0, failures: [] },
  { connector: "devices", status: "complete", startedAt: "2026-12-07T07:00:08Z", accountsRead: 7, accountsFailed: 0, failures: [] },
  {
    connector: "backup",
    status: "partial",
    startedAt: "2026-12-07T07:00:12Z",
    accountsRead: 4,
    accountsFailed: 1,
    failures: [{ externalId: "demo-backup-brightpath", error: "Demo adapter: simulated timeout. No live system is contacted." }],
  },
  { connector: "tickets", status: "complete", startedAt: "2026-12-07T07:00:18Z", accountsRead: 8, accountsFailed: 0, failures: [] },
];

export const connectorMeta = [
  { key: "billing", label: "Billing", detail: "Invoices and subscribed quantities" },
  { key: "devices", label: "Device management", detail: "Computers and the last signed-in user" },
  { key: "backup", label: "Backup", detail: "Protected computers" },
  { key: "tickets", label: "Ticketing", detail: "Open tickets" },
] as const;

export function clientById(id: string): Client {
  const client = clients.find((item) => item.id === id);
  if (!client) throw new Error(`Unknown sample client ${id}`);
  return client;
}

export function packageById(id: string): Package {
  const item = packages.find((pkg) => pkg.id === id);
  if (!item) throw new Error(`Unknown sample package ${id}`);
  return item;
}

export function devicesFor(clientId: string): Device[] {
  return devices.filter((device) => device.clientId === clientId);
}
