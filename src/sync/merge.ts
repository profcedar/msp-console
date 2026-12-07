import type { Snapshot } from "@/integrations/types";

function key(snapshot: Snapshot): string {
  return `${snapshot.connector}:${snapshot.clientId}`;
}

/**
 * Successful snapshots replace the previous read for that client.
 * A client that failed this run keeps whatever snapshot was already stored.
 */
export function mergeSnapshots(
  previous: Snapshot[],
  run: { connector: string; snapshots: Snapshot[]; failedClientIds: string[] },
): Snapshot[] {
  const map = new Map(previous.map((snapshot) => [key(snapshot), snapshot]));
  for (const snapshot of run.snapshots) map.set(key(snapshot), snapshot);
  // Failed clients are absent from run.snapshots, so their previous rows stay.
  // Touch the failed ids so a caller can see they were considered and not removed.
  for (const clientId of run.failedClientIds) {
    const existing = map.get(`${run.connector}:${clientId}`);
    if (existing) map.set(`${run.connector}:${clientId}`, existing);
  }
  return [...map.values()].sort((a, b) => key(a).localeCompare(key(b)));
}
