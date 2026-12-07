import { runAll } from "./runner";

const runs = await runAll();
const report = {
  note: "Dry run. Nothing is saved. No live system is contacted.",
  runs: runs.map((run) => ({
    connector: run.connector,
    label: run.label,
    status: run.status,
    accountsRead: run.accountsRead,
    accountsFailed: run.accountsFailed,
    failures: run.failures.map((failure) => ({ externalId: failure.externalId, error: failure.error })),
    snapshots: run.snapshots,
  })),
};

console.log(JSON.stringify(report, null, 2));
