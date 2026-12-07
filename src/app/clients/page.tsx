import Link from "next/link";
import { Shell } from "@/components/shell";
import { Pill } from "@/components/ui";
import { clientViews, demoAssumptions } from "@/demo/model";

export default function ClientsPage() {
  const rows = clientViews();
  return (
    <Shell current="/clients">
      <h1>Clients</h1>
      <p className="muted">{demoAssumptions.monthLabel}. Each row is a fictional company in the sample month.</p>
      <section className="card">
        <table className="data">
          <thead>
            <tr>
              <th>Client</th>
              <th>Sector</th>
              <th>Package</th>
              <th className="num">Users</th>
              <th className="num">Computers</th>
              <th className="num">Ratio</th>
              <th className="num">Open tickets</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((client) => (
              <tr key={client.id}>
                <td>
                  <Link href={`/clients/${client.id}`}>{client.name}</Link>
                </td>
                <td>{client.sector}</td>
                <td>{client.packageName}</td>
                <td className="num">{client.users}</td>
                <td className="num">{client.deviceCount}</td>
                <td className="num">
                  {client.findings.some((finding) => finding.kind === "above_model_ratio") ? (
                    <Pill tone="warn">{client.ratioLabel}</Pill>
                  ) : (
                    client.ratioLabel
                  )}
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
