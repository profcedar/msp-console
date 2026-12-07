import Link from "next/link";
import type { ReactNode } from "react";

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/clients", label: "Clients" },
  { href: "/devices", label: "Devices" },
  { href: "/tickets", label: "Tickets" },
  { href: "/billing", label: "Billing" },
  { href: "/drift", label: "Drift" },
  { href: "/catalog", label: "Catalog" },
  { href: "/sync", label: "Sync" },
] as const;

export type Section = (typeof NAV)[number]["href"] | null;

export function Shell({ current, children }: { current: Section; children: ReactNode }) {
  return (
    <div className="shell">
      <aside className="side">
        <div className="side-top">
          <Link href="/" className="brand">
            MSP Console
          </Link>
          <p className="brand-note">Sample data only</p>
        </div>
        <nav aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <p className="operator">Demo operator</p>
      </aside>
      <div className="main">
        <p className="banner">Public demo. Companies, invoices, and sync results are fictional. No vendor is contacted.</p>
        <div className="page">{children}</div>
      </div>
    </div>
  );
}
