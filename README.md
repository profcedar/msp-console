# MSP Console

A sample operations console for a managed service practice. It shows one month across fictional clients: what was invoiced, what the connectors last reported, and where the two disagree.

Companies, invoices, device names, and ticket titles in this repository are sample data. The connectors are in-memory mocks. Nothing here calls a vendor, and the app does not need a credential to run.

## Features

- Multi-client overview for a month, with revenue, known cost, company cost, and the difference
- Per-client subscriptions, invoices, computers, and open tickets
- Drift between subscribed or invoiced quantities and the latest connector snapshot
- Device ratios: actual computers per user, the ratio the price assumed, break-even, and the ratio at a target margin
- Dated package prices, so a past month keeps the price that was in effect
- Exact decimal money. An unknown cost stays unknown, and a difference that is missing a cost is labeled "so far" rather than profit
- An unused vendor minimum shown as company cost, on its own line
- A connector interface with mock billing, device, backup, and ticketing adapters
- A sync runner that records complete, partial, and error runs, and keeps the previous snapshot when an account fails
- A dry run that prints the normalized snapshot and saves nothing
- Quantity changes are refused. A real change would need an idempotency key and an approval id, and this demo does not send one

## Screenshots

Overview for the sample month. Brightpath Clinic's backup read failed, so client cost is a lower bound and the difference is not called profit.

![Overview of eight fictional clients for December 2026](docs/screenshots/overview.png)

Acme Dental is over the model ratio (1.50 computers per user against 1.25). Cost lines, break-even, and the target ratio are on the client page.

![Acme Dental client page with cost lines and computers](docs/screenshots/client.png)

Drift lists unbilled seats, invoice mismatches, stale snapshots, failed reads, and annual terms that wait for renewal.

![Drift findings for the sample month](docs/screenshots/drift.png)

The sync page runs the mock adapters. Backup stays partial, and Brightpath Clinic's earlier snapshot is left in place.

![Sync page after a simulated nightly run](docs/screenshots/sync.png)

The same folder has billing, devices, tickets, and catalog captures.

## Architecture

```mermaid
flowchart LR
  fixtures["Sample fixtures"]
  billing["Billing mock"]
  devices["Device mock"]
  backup["Backup mock"]
  tickets["Ticketing mock"]
  runner["Sync runner"]
  merge["Snapshot merge"]
  domain["Money, drift, ratios"]
  ui["Console pages"]

  fixtures --> billing
  fixtures --> devices
  fixtures --> backup
  fixtures --> tickets
  billing --> runner
  devices --> runner
  backup --> runner
  tickets --> runner
  runner --> merge
  fixtures --> domain
  domain --> ui
  merge --> ui
```

| Piece | Where | What it does |
| --- | --- | --- |
| Money | `src/lib/money.ts` | Decimal amounts. JavaScript numbers are refused. Unknown totals are lower bounds. |
| Economics | `src/domain/economics.ts` | Invoice revenue, vendor cost, labor, break-even ratio, and target ratio. |
| Drift | `src/domain/drift.ts` | Compares the subscription and invoice with connector snapshots. |
| Fixtures | `src/demo/fixtures.ts` | The fictional December 2026 month the pages render. |
| Connectors | `src/integrations/` | The `Connector` contract, an HTTP helper for a future live adapter, and the mocks. |
| Sync | `src/sync/` | Runner, snapshot merge, dry run, and the disabled write path. |
| UI | `src/app/` | Overview, clients, devices, tickets, billing, drift, catalog, and sync. |

A live adapter would implement `Connector` and use `fetchJson` (`src/integrations/http.ts`). `connectLive()` throws, so this build cannot open a connection. The HTTP helper retries reads only. A POST that is not marked idempotent is sent once, and errors do not include the request body.

Failed accounts are omitted from the new snapshot list. `mergeSnapshots` replaces only the accounts that succeeded, so a timeout does not wipe the last good read.

## Run locally

Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. No database and no environment file are required.

```bash
npm test            # unit tests
npm run sync:dry    # print a mock sync; saves nothing
npm run check       # typecheck, lint, and tests
npm run build       # production build
```

`.env.example` lists placeholder variable names for a deployment that adds its own live adapters. This demo does not read them.

## Sample month

The fixtures are fixed to December 2026 so the screens and tests stay stable.

- Eight fictional clients, including Acme Dental and Northwind Library
- Workplace is $89 per user. An earlier dated price, $84, applies before October 2026
- Acme Dental has more computers per user than the model (1.25)
- Northwind Library is billed for fewer mailboxes than email security reports
- Brightpath Clinic's backup read fails, so that cost is unknown
- Cobalt Fitness's invoice quantity does not match the subscription, and its ticket snapshot is stale
- Paperplane Legal is on an annual term, so a decrease waits for renewal
- After-hours answering has a $220 monthly minimum. Clients use $90. The $130 gap is company cost

## License

MIT. Copyright (c) 2026 Abiezer Fraga. See [LICENSE](LICENSE).
