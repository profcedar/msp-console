import type { ReactNode } from "react";

export function Pill({ tone = "info", children }: { tone?: "good" | "warn" | "bad" | "info"; children: ReactNode }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="stat">
      <div className="small muted">{label}</div>
      <div className="stat-value">{value}</div>
      {note ? <div className="small muted">{note}</div> : null}
    </div>
  );
}

export function runTone(status: string): "good" | "warn" | "bad" | "info" {
  if (status === "complete" || status === "paid") return "good";
  if (status === "partial" || status === "open" || status === "waiting") return "warn";
  if (status === "error" || status === "urgent") return "bad";
  return "info";
}

export function priorityTone(priority: string): "good" | "warn" | "bad" | "info" {
  if (priority === "urgent") return "bad";
  if (priority === "high") return "warn";
  return "info";
}
