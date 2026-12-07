import Link from "next/link";
import { notFound } from "next/navigation";
import { Shell } from "@/components/shell";
import { Pill, Stat, priorityTone, runTone } from "@/components/ui";
import { clientView } from "@/demo/model";

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = clientView(id);
  if (!client) notFound();

  return (
    <Shell current="/clients">
      <p className="small">
        <Link href="/clients">Clients</Link>
      </p>
      <h1>{client.name}</h1>
      <p className="muted">
        {client.sector} · {client.packageName} ({client.packageUnit}) · {client.termLabel}
        {client.renewalLabel ? ` · renews ${client.renewalLabel}` : ""}
      </p>

      <div className="stats">
        <Stat label="Invoiced" value={client.invoiced} note={`${client.invoiceNumber} · ${client.invoiceStatus}`} />
        <Stat label="Known cost" value={client.costLabel} />
        <Stat label="Difference" value={client.differenceLabel} note={client.differenceNote ?? undefined} />
        <Stat label="Computers / user" value={client.ratioLabel} note={`${client.deviceCount} computers, ${client.users} users`} />
      </div>

      {client.findings.length > 0 && (
        <section className="card">
          <h2>This client</h2>
          {client.findings.map((finding) => (
            <div className="finding" key={finding.kind}>
              <Pill tone={finding.severity === "info" ? "info" : finding.severity}>{finding.severity}</Pill>
              <div>
                <strong>{finding.subject}</strong>
                <div>{finding.message}</div>
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="card">
        <h2>Subscription and invoice</h2>
        <table className="data">
          <tbody>
            <tr>
              <th>Subscription</th>
              <td>
                {client.quantity} × {client.packageName}
              </td>
            </tr>
            <tr>
              <th>Invoice</th>
              <td>
                {client.invoiceNumber} · {client.invoiceIssued} · {client.invoiceQuantity} × {client.invoiceDescription}{" "}
                <Pill tone={runTone(client.invoiceStatus)}>{client.invoiceStatus}</Pill>
              </td>
            </tr>
            <tr>
              <th>Break-even ratio</th>
              <td>
                {client.breakEvenLabel}
                <div className="small muted">{client.breakEvenNote}</div>
              </td>
            </tr>
            <tr>
              <th>Target ratio</th>
              <td>
                {client.targetLabel}
                <div className="small muted">{client.targetNote}</div>
              </td>
            </tr>
            <tr>
              <th>Margin at the model ratio</th>
              <td>{client.marginAtModelLabel}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2>Cost lines</h2>
        <table className="data">
          <thead>
            <tr>
              <th>Line</th>
              <th>Detail</th>
              <th className="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            {client.lines.map((line) => (
              <tr key={line.label}>
                <td>{line.label}</td>
                <td className="muted">{line.detail}</td>
                <td className={line.unknown ? "num unknown" : "num"}>{line.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small muted">Per-user stack {client.userCostLabel}. Device stack {client.deviceCostLabel}. Cost per user {client.perUserLabel}.</p>
      </section>

      <section className="card">
        <h2>Computers</h2>
        <p className="small muted">Reported by {client.reportedBy}. One person can be the last user on more than one computer.</p>
        <div className="scroll-box">
          <table className="data">
            <thead>
              <tr>
                <th>Name</th>
                <th>Kind</th>
                <th>Last user</th>
              </tr>
            </thead>
            <tbody>
              {client.devices.map((device) => (
                <tr key={device.name}>
                  <td>{device.name}</td>
                  <td>{device.kind}</td>
                  <td>{device.lastUser}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Open tickets</h2>
        {client.tickets.length === 0 ? (
          <p className="small">No open tickets in the sample.</p>
        ) : (
          <table className="data">
            <thead>
              <tr>
                <th>Id</th>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {client.tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td>{ticket.id}</td>
                  <td>{ticket.title}</td>
                  <td>
                    <Pill tone={priorityTone(ticket.priority)}>{ticket.priority}</Pill>
                  </td>
                  <td>{ticket.status}</td>
                  <td>{ticket.updated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </Shell>
  );
}
