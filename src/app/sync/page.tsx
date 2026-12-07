import { Shell } from "@/components/shell";
import { Pill, runTone } from "@/components/ui";
import { syncBoard } from "@/demo/model";
import { SimulateSync } from "./simulate-sync";

export default function SyncPage() {
  const rows = syncBoard();
  return (
    <Shell current="/sync">
      <h1>Sync</h1>
      <p className="muted">
        Four connectors share one runner. A partial run keeps every account that succeeded. A failed account does not delete the previous snapshot. Writes are disabled.
      </p>
      <section className="card">
        <h2>Sample reads already on file</h2>
        <table className="data">
          <thead>
            <tr>
              <th>Connector</th>
              <th>Mode</th>
              <th>Status</th>
              <th className="num">Read</th>
              <th className="num">Failed</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <td>
                  <strong>{row.label}</strong>
                  <div className="small muted">{row.detail}</div>
                </td>
                <td>{row.mode}</td>
                <td>
                  <Pill tone={runTone(row.status)}>{row.status}</Pill>
                </td>
                <td className="num">{row.accountsRead}</td>
                <td className="num">{row.accountsFailed}</td>
                <td className="small">{row.started}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.flatMap((row) => row.failures).length > 0 && (
          <p className="small">
            {rows.flatMap((row) => row.failures).map((failure) => (
              <span key={failure.externalId}>
                {failure.externalId}: {failure.error}
              </span>
            ))}
          </p>
        )}
      </section>
      <section className="card">
        <h2>Run it again</h2>
        <SimulateSync />
        <p className="small muted">
          From a terminal, <code>npm run sync:dry</code> prints the same normalized snapshot and saves nothing. A live adapter would implement the same <code>Connector</code> interface and call the HTTP helper. <code>connectLive()</code> refuses, so this build cannot reach a vendor.
        </p>
      </section>
    </Shell>
  );
}
