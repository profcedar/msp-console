import { mockConnectors } from "./mocks";
import type { Connector } from "./types";

export type ConnectorEntry = {
  key: string;
  label: string;
  detail: string;
  /** This public demo always uses the mock. A private deployment would swap in a live factory. */
  mode: "mock";
  make: () => Connector;
};

export const CONNECTORS: ConnectorEntry[] = mockConnectors().map((connector) => ({
  key: connector.key,
  label: connector.label,
  detail:
    connector.key === "billing"
      ? "Invoices and subscribed quantities"
      : connector.key === "devices"
        ? "Computers and the last signed-in user"
        : connector.key === "backup"
          ? "Protected computers"
          : "Open tickets",
  mode: "mock" as const,
  make: () => connector,
}));

export function connectors(): Connector[] {
  return CONNECTORS.map((entry) => entry.make());
}
