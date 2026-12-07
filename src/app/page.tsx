import Link from "next/link";
import { Shell } from "@/components/shell";
import { Pill, Stat } from "@/components/ui";
import { demoAssumptions, overview } from "@/demo/model";

export default function HomePage() {
  const data = overview();
  return (
    <Shell current="/">
      <h1>Overview</h1>
      <p className="muted">
        {data.monthLabel} · {data.clientCount} sample clients · as of {data.asOfLabel}
      </p>
      <div className="stats">
        {data.stats.map((stat) => (
          <Stat key={stat.label} label={stat.label} value={stat.value} note={stat.note} />
        ))}
      </div>

      <section className="card">
        <h2>Needs attention</h2>
        {data.attention.length === 0 ? (
          <p className="small">Nothing in the sample month needs a look.</p>
        ) : (
          <ul className="stack">
            {data.attention.map((item) => (
              <li key={item.text}>
                <Link href={item.href}>{item.text}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Last sample sync</h2>
        <div className="connector-grid">
          {data.connectors.map((connector) => (
            <div key={connector.key}>
              <div>
                <strong>{connector.label}</strong> <Pill tone={connector.status === "complete" ? "good" : connector.status === "partial" ? "warn" : "bad"}>{connector.status}</Pill>
              </div>
              <div className="small muted">{connector.detail}</div>
            </div>
          ))}
        </div>
        <p className="small muted">
          <Link href="/sync">Open sync</Link> to run the mock adapters again. The model ratio is {demoAssumptions.modelRatio} computers per user.
        </p>
      </section>

      <section className="card">
        <h2>Clients</h2>
        <table className="data">
          <thead>
            <tr>
              <th>Client</th>
              <th>Package</th>
              <th className="num">Invoiced</th>
              <th className="num">Difference</th>
              <th className="num">Open tickets</th>
            </tr>
          </thead>
          <tbody>
            {data.clients.map((client) => (
              <tr key={client.id}>
                <td>
                  <Link href={`/clients/${client.id}`}>{client.name}</Link>
                </td>
                <td>{client.packageName}</td>
                <td className="num">{client.invoiced}</td>
                <td className="num">
                  <Pill tone={client.tone}>{client.difference}</Pill>
                </td>
                <td className="num">{client.openTickets}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </Shell>
  );
}
