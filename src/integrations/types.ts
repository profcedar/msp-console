// Contract every connector implements. Mock adapters in this demo. A live adapter would
// call fetchJson and return the same shapes.

export type Metric = { metric: string; quantity: string };

export type DeviceRecord = {
  externalId: string;
  name: string;
  kind: "workstation" | "server";
  lastUser: string | null;
};

export type TicketRecord = {
  externalId: string;
  title: string;
  priority: string;
  status: string;
};

export type AccountRef = {
  connector: string;
  externalId: string;
  clientId: string;
  name: string;
};

export type PullOk = {
  ok: true;
  takenOn: string;
  metrics: Metric[];
  devices?: DeviceRecord[];
  tickets?: TicketRecord[];
};

export type PullFail = { ok: false; error: string };

export interface Connector {
  key: string;
  label: string;
  listAccounts(): Promise<AccountRef[]>;
  pull(account: AccountRef): Promise<PullOk | PullFail>;
}

export type Snapshot = {
  connector: string;
  clientId: string;
  takenOn: string;
  metrics: Metric[];
};

export type ConnectorRun = {
  connector: string;
  label: string;
  status: "complete" | "partial" | "error";
  accountsRead: number;
  accountsFailed: number;
  failures: { externalId: string; clientId: string; error: string }[];
  snapshots: Snapshot[];
};
