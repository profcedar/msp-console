import Link from "next/link";
import { Shell } from "@/components/shell";
import { Pill, Stat } from "@/components/ui";
import { billingSummary } from "@/demo/model";

export default function BillingPage() {
  const data = billingSummary();
  return (
    <Shell current="/billing">
      <h1>Billing</h1>
      <p className="muted">
        {data.monthLabel} invoices are the revenue. A cost with no successful read stays unknown, so the difference on that client is a lower bound and is not called profit.
      </p>
      <section className="card">
        <table className="data">
          <thead>
            <tr>
              <th>Client</th>
              <th className="num">Invoiced</th>
              <th className="num">Cost</th>
              <th className="num">Difference</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/clients/${row.id}`}>{row.name}</Link>
                </td>
                <td className="num">{row.invoiced}</td>
                <td className="num">{row.cost}</td>
                <td className="num">
                  <Pill tone={row.tone}>{row.difference}</Pill>
                  {row.note ? <div className="small muted">{row.note}</div> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card">
        <h2>Company cost</h2>
        <p>{data.minimum.note}</p>
        <div className="stats">
          <Stat label={data.minimum.label} value={data.minimum.minimum} note="Monthly minimum" />
          <Stat label="Used by clients" value={data.minimum.used} />
          <Stat label="Unused minimum" value={data.minimum.shortfall} note="Company cost, on its own line" />
        </div>
      </section>
    </Shell>
  );
}
