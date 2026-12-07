// In-memory adapters. They read the sample fixtures and never open a network connection.

import {
  DEMO_AS_OF,
  clients,
  devicesFor,
  invoices,
  tickets,
  type Client,
} from "@/demo/fixtures";
import type { AccountRef, Connector, PullFail, PullOk } from "./types";

const TIMEOUT = "Demo adapter: simulated timeout. No live system is contacted.";

function account(connector: string, client: Client): AccountRef {
  return {
    connector,
    externalId: `demo-${connector}-${client.id}`,
    clientId: client.id,
    name: client.name,
  };
}

function ok(takenOn: string, metrics: PullOk["metrics"], extra: Partial<PullOk> = {}): PullOk {
  return { ok: true, takenOn, metrics, ...extra };
}

export function billingConnector(): Connector {
  return {
    key: "billing",
    label: "Billing",
    async listAccounts() {
      return clients.map((client) => account("billing", client));
    },
    async pull(item) {
      const client = clients.find((row) => row.id === item.clientId);
      const invoice = invoices.find((row) => row.clientId === item.clientId);
      if (!client || !invoice) return { ok: false, error: "Sample client is missing an invoice." } satisfies PullFail;
      const metrics = [
        { metric: "subscription_quantity", quantity: String(client.quantity) },
        { metric: "invoice_quantity", quantity: invoice.quantity },
      ];
      if (client.emailObserved) metrics.push({ metric: "protected_mailboxes", quantity: client.emailObserved });
      return ok(DEMO_AS_OF, metrics);
    },
  };
}

export function devicesConnector(): Connector {
  return {
    key: "devices",
    label: "Device management",
    async listAccounts() {
      return clients.filter((client) => client.devicesLinked).map((client) => account("devices", client));
    },
    async pull(item) {
      const client = clients.find((row) => row.id === item.clientId);
      if (!client?.devicesLinked || !client.devicesTakenOn) {
        return { ok: false, error: "No device-management account is linked." } satisfies PullFail;
      }
      const list = devicesFor(client.id);
      return ok(
        client.devicesTakenOn,
        [{ metric: "computers", quantity: String(list.length) }],
        {
          devices: list.map((device) => ({
            externalId: device.id,
            name: device.name,
            kind: device.kind,
            lastUser: device.lastUser,
          })),
        },
      );
    },
  };
}

export function backupConnector(): Connector {
  return {
    key: "backup",
    label: "Backup",
    async listAccounts() {
      return clients.filter((client) => client.backup.state !== "not_included").map((client) => account("backup", client));
    },
    async pull(item) {
      const client = clients.find((row) => row.id === item.clientId);
      if (!client || client.backup.state === "not_included") {
        return { ok: false, error: "Backup is not part of this client's package." } satisfies PullFail;
      }
      if (client.backup.state === "failed") return { ok: false, error: TIMEOUT } satisfies PullFail;
      const count = String(devicesFor(client.id).length);
      return ok(client.backup.takenOn, [{ metric: "backup_devices", quantity: count }]);
    },
  };
}

export function ticketsConnector(): Connector {
  return {
    key: "tickets",
    label: "Ticketing",
    async listAccounts() {
      return clients.map((client) => account("tickets", client));
    },
    async pull(item) {
      const client = clients.find((row) => row.id === item.clientId);
      if (!client) return { ok: false, error: "Sample client is missing." } satisfies PullFail;
      const open = tickets.filter((ticket) => ticket.clientId === client.id);
      return ok(
        client.ticketsTakenOn,
        [{ metric: "open_tickets", quantity: String(open.length) }],
        {
          tickets: open.map((ticket) => ({
            externalId: ticket.id,
            title: ticket.title,
            priority: ticket.priority,
            status: ticket.status,
          })),
        },
      );
    },
  };
}

export function mockConnectors(): Connector[] {
  return [billingConnector(), devicesConnector(), backupConnector(), ticketsConnector()];
}
