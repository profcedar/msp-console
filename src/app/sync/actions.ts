"use server";

import { clients, priorSnapshots } from "@/demo/fixtures";
import { mergeSnapshots } from "@/sync/merge";
import { runAll } from "@/sync/runner";

export type SimulatedConnector = {
  label: string;
  status: "complete" | "partial" | "error";
  accountsRead: number;
  accountsFailed: number;
  failures: { externalId: string; error: string }[];
};

export type Simulation = {
  connectors: SimulatedConnector[];
  kept: { clientName: string; takenOn: string } | null;
};

export async function simulateNightlySync(previous: Simulation | null, formData: FormData): Promise<Simulation> {
  void previous;
  void formData;
  const runs = await runAll();
  const backup = runs.find((run) => run.connector === "backup");
  let kept: Simulation["kept"] = null;
  if (backup) {
    const merged = mergeSnapshots(priorSnapshots, {
      connector: backup.connector,
      snapshots: backup.snapshots,
      failedClientIds: backup.failures.map((failure) => failure.clientId),
    });
    const snapshot = merged.find((item) => item.connector === "backup" && item.clientId === "brightpath");
    if (snapshot) {
      kept = {
        clientName: clients.find((client) => client.id === snapshot.clientId)?.name ?? snapshot.clientId,
        takenOn: snapshot.takenOn,
      };
    }
  }
  return {
    connectors: runs.map((run) => ({
      label: run.label,
      status: run.status,
      accountsRead: run.accountsRead,
      accountsFailed: run.accountsFailed,
      failures: run.failures.map((failure) => ({ externalId: failure.externalId, error: failure.error })),
    })),
    kept,
  };
}
