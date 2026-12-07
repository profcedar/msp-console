"use client";

import { useActionState } from "react";
import { Pill, runTone } from "@/components/ui";
import { simulateNightlySync, type Simulation } from "./actions";

export function SimulateSync() {
  const [state, action, pending] = useActionState(simulateNightlySync, null as Simulation | null);
  return (
    <form action={action}>
      <button className="button" type="submit" disabled={pending}>
        {pending ? "Running sample sync…" : "Simulate nightly sync"}
      </button>
      <p className="small muted">Runs the mock adapters in this process. Nothing is saved and no network call is made.</p>
      {state ? (
        <div>
          <table className="data">
            <thead>
              <tr>
                <th>Connector</th>
                <th>Status</th>
                <th className="num">Read</th>
                <th className="num">Failed</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {state.connectors.map((connector) => (
                <tr key={connector.label}>
                  <td>{connector.label}</td>
                  <td>
                    <Pill tone={runTone(connector.status)}>{connector.status}</Pill>
                  </td>
                  <td className="num">{connector.accountsRead}</td>
                  <td className="num">{connector.accountsFailed}</td>
                  <td className="small">{connector.failures.map((failure) => failure.error).join(" ") || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {state.kept ? (
            <p>
              {state.kept.clientName} still has its backup snapshot from {state.kept.takenOn}. The failed read did not remove it.
            </p>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
