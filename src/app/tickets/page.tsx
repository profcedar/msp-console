import Link from "next/link";
import { Shell } from "@/components/shell";
import { Pill, priorityTone } from "@/components/ui";
import { ticketRows } from "@/demo/model";

const RANK: Record<string, number> = { urgent: 0, high: 1, normal: 2, low: 3 };

export default function TicketsPage() {
  const rows = ticketRows().sort((a, b) => (RANK[a.priority] ?? 9) - (RANK[b.priority] ?? 9) || a.clientName.localeCompare(b.clientName));
  return (
    <Shell current="/tickets">
      <h1>Tickets</h1>
      <p className="muted">Open items from the sample ticketing connector. Resolved tickets are not in this month&apos;s fixture.</p>
      <section className="card">
        <table className="data">
          <thead>
            <tr>
              <th>Id</th>
              <th>Client</th>
              <th>Title</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((ticket) => (
              <tr key={ticket.id}>
                <td>{ticket.id}</td>
                <td>
                  <Link href={`/clients/${ticket.clientId}`}>{ticket.clientName}</Link>
                </td>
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
      </section>
    </Shell>
  );
}
