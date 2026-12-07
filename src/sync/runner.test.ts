import { describe, expect, it } from "vitest";
import { priorSnapshots } from "@/demo/fixtures";
import type { Connector } from "@/integrations/types";
import { mergeSnapshots } from "./merge";
import { runAll, runConnector } from "./runner";
import { requestQuantityChange } from "./writes";

describe("sync runner", () => {
  it("marks backup partial and keeps the previous snapshot for the failed client", async () => {
    const runs = await runAll();
    const backup = runs.find((run) => run.connector === "backup");
    const devices = runs.find((run) => run.connector === "devices");
    expect(backup?.status).toBe("partial");
    expect(backup?.failures.map((failure) => failure.clientId)).toEqual(["brightpath"]);
    expect(backup?.snapshots.some((snapshot) => snapshot.clientId === "brightpath")).toBe(false);
    expect(devices?.status).toBe("complete");
    expect(devices?.accountsRead).toBe(7);

    const merged = mergeSnapshots(priorSnapshots, {
      connector: "backup",
      snapshots: backup?.snapshots ?? [],
      failedClientIds: backup?.failures.map((failure) => failure.clientId) ?? [],
    });
    expect(merged.find((snapshot) => snapshot.clientId === "brightpath")?.takenOn).toBe("2026-12-01");
    expect(merged.find((snapshot) => snapshot.clientId === "acme")?.takenOn).toBe("2026-12-07");
  });

  it("is an error when every account fails, and when listing accounts throws", async () => {
    const failing: Connector = {
      key: "sample",
      label: "Sample",
      async listAccounts() {
        return [{ connector: "sample", externalId: "demo-sample-a", clientId: "a", name: "A" }];
      },
      async pull() {
        return { ok: false, error: "down" };
      },
    };
    expect((await runConnector(failing)).status).toBe("error");

    const exploding: Connector = {
      key: "sample",
      label: "Sample",
      async listAccounts() {
        throw new Error("unreachable");
      },
      async pull() {
        return { ok: true, takenOn: "2026-12-07", metrics: [] };
      },
    };
    const run = await runConnector(exploding);
    expect(run.status).toBe("error");
    expect(run.snapshots).toEqual([]);
  });
});

describe("quantity changes", () => {
  it("refuses without an idempotency key and approval id, and refuses even with both", () => {
    expect(requestQuantityChange({ idempotencyKey: "", approvalId: "apr-1", externalId: "demo-billing-acme", sku: "workplace", quantity: 1 }).reason).toMatch(/idempotency key/);
    expect(requestQuantityChange({ idempotencyKey: "key-1", approvalId: "apr-1", externalId: "demo-billing-acme", sku: "workplace", quantity: 1 })).toEqual({
      accepted: false,
      reason: "Quantity changes are disabled in this demo. Nothing was sent.",
    });
  });
});
