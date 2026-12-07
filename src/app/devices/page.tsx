import Link from "next/link";
import { Shell } from "@/components/shell";
import { Pill } from "@/components/ui";
import { demoAssumptions, deviceRows } from "@/demo/model";

export default function DevicesPage() {
  const rows = deviceRows();
  return (
    <Shell current="/devices">
      <h1>Devices</h1>
      <p className="muted">
        The sample prices assume {demoAssumptions.modelRatio} computers per billed user. The target margin is {demoAssumptions.targetMarginLabel}.
        Break-even is where known cost meets the invoice. A missing cost leaves the ratio blank.
      </p>
      <section className="card">
        <table className="data">
          <thead>
            <tr>
              <th>Client</th>
              <th className="num">Users</th>
              <th className="num">Computers</th>
              <th className="num">Actual</th>
              <th className="num">Cost / user</th>
              <th className="num">At model</th>
              <th className="num">Break-even</th>
              <th className="num">Target</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/clients/${row.id}`}>{row.name}</Link>
                </td>
                <td className="num">{row.users}</td>
                <td className="num">{row.devices}</td>
                <td className="num">{row.over ? <Pill tone="warn">{row.ratio}</Pill> : row.ratio}</td>
                <td className="num">{row.perUser}</td>
                <td className="num">{row.marginAtModel}</td>
                <td className="num">{row.breakEven}</td>
                <td className="num">{row.target}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </Shell>
  );
}
