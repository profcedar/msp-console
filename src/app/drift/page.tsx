import Link from "next/link";
import { Shell } from "@/components/shell";
import { Pill } from "@/components/ui";
import { allFindings, clientViews } from "@/demo/model";

export default function DriftPage() {
  const findings = allFindings();
  const names = new Map(clientViews().map((client) => [client.id, client.name]));
  return (
    <Shell current="/drift">
      <h1>Drift</h1>
      <p className="muted">
        Places where the latest sample snapshot and the subscription or invoice disagree, plus stale reads and annual terms that wait for renewal.
      </p>
      <section className="card">
        {findings.map((finding) => (
          <div className="finding" key={`${finding.clientId}-${finding.kind}`}>
            <Pill tone={finding.severity === "info" ? "info" : finding.severity}>{finding.severity}</Pill>
            <div>
              <strong>
                <Link href={`/clients/${finding.clientId}`}>{names.get(finding.clientId)}</Link> · {finding.subject}
              </strong>
              <div>{finding.message}</div>
            </div>
          </div>
        ))}
      </section>
    </Shell>
  );
}
