import type { Connector, ConnectorRun } from "@/integrations/types";
import { connectors } from "@/integrations/registry";

/** One read of one connector. Nothing is deleted. Partial means some accounts failed and the rest were kept. */
export async function runConnector(connector: Connector): Promise<ConnectorRun> {
  let accounts;
  try {
    accounts = await connector.listAccounts();
  } catch (err) {
    return {
      connector: connector.key,
      label: connector.label,
      status: "error",
      accountsRead: 0,
      accountsFailed: 0,
      failures: [{ externalId: "*", clientId: "", error: (err as Error).message }],
      snapshots: [],
    };
  }

  const snapshots: ConnectorRun["snapshots"] = [];
  const failures: ConnectorRun["failures"] = [];
  for (const account of accounts) {
    const result = await connector.pull(account);
    if (result.ok) {
      snapshots.push({ connector: connector.key, clientId: account.clientId, takenOn: result.takenOn, metrics: result.metrics });
    } else {
      failures.push({ externalId: account.externalId, clientId: account.clientId, error: result.error });
    }
  }

  const status = failures.length === 0 ? "complete" : snapshots.length === 0 ? "error" : "partial";
  return {
    connector: connector.key,
    label: connector.label,
    status,
    accountsRead: snapshots.length,
    accountsFailed: failures.length,
    failures,
    snapshots,
  };
}

export async function runAll(list: Connector[] = connectors()): Promise<ConnectorRun[]> {
  const runs: ConnectorRun[] = [];
  for (const connector of list) runs.push(await runConnector(connector));
  return runs;
}
