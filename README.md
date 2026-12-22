# SolarPanel Enterprise ERP

A full-stack SolarPanel ERP starter built with React + TypeScript + Tailwind CSS, Express, MongoDB/Mongoose, REST APIs, JWT authentication, and role-based authorization. The responsive UI follows the supplied SolarPanel login and dashboard references: dark navy navigation, white surfaces, solar-green actions, energy production charts, alerts, and branded login.

## Highlights

- **Quotations:** create price quotes, track them from Draft to Sent to Accepted or Rejected, and see the total quoted value.
- **Suppliers:** keep vendor contacts, cities and supply categories.
- **Project Plan:** track milestones, tasks and equipment. Equipment allocated across all projects cannot exceed the stock in Inventory.
- **Alert thresholds:** set the warning and critical inverter health levels under Settings → Alert thresholds (defaults: 70% and 50%). They apply to new readings.
- **Customer suggestions:** quotation, project and maintenance forms offer existing customers in a dropdown.
- **Low stock warning:** the Inventory page lists items with 10 units or fewer.

## Start locally

Requirements: Node.js 20+, npm, and MongoDB 6+.

```bash
npm install
cp .env.example .env
# Set MONGODB_URI, a random JWT_SECRET (32+ chars), and BOOTSTRAP_SECRET in .env
npm run server       # API on http://localhost:4000
npm run dev          # Vite on http://localhost:5173
```

For a containerized deployment, set `MONGO_PASSWORD`, `JWT_SECRET`, `BOOTSTRAP_SECRET`, and `SEED_DEMO=false` in `.env`, then run `docker compose up --build -d`. The web container serves the React app and reverse-proxies `/api` to Express; MongoDB data is held in a named volume. Change every example secret before deployment.

For a new production database, create the first Owner once using the secret bootstrap endpoint (it refuses after an account exists):

```bash
curl -X POST http://localhost:8080/api/auth/bootstrap \\
  -H 'Content-Type: application/json' \\
  -d '{"name":"Workspace Owner","email":"owner@example.com","password":"Use-A-Unique-12+Char-Password","companyName":"Your Company","bootstrapSecret":"YOUR_BOOTSTRAP_SECRET"}'
```

`SEED_DEMO=true` is for local development only; it creates known demo credentials and is ignored in production.

For local demo accounts and sample records, set `SEED_DEMO=true` in development; seeding is deliberately disabled in production. `npm test` runs the role, domain-model, and validation test suite. `npm run migrate` copies records from the older shared collection into the new per-module collections while retaining the legacy collection.

**Demo logins** (all use password `solar2026`): `owner@solarpanel.com`, `manager@solarpanel.com`, `finance@solarpanel.com`, `tech@solarpanel.com`, and `operator@solarpanel.com`. Legacy demo alias: `admin@solarpanel.com` (Owner).

There are exactly five primary roles: Owner (19 modules), Manager (19), Finance (9), Technician (7), and Operator (10). Frontend navigation/permissions and backend RBAC both consume the same `shared/roles.json` contract to reduce policy drift. Owner and Manager can access every workspace module. Finance is scoped to customers, sales, purchases, billing, payments, quotations, suppliers, analytics, and reports. Technician is scoped to inventory, projects, installations, maintenance, project plan, analytics, and reports. Operator is scoped to shops, branches, customers, inventory, sales, purchases, installations, maintenance, quotations, and suppliers. The dashboard is role-tailored: Finance gets invoice/collections summaries; Technician gets site-health and service workload; Operator gets branch sales, purchase, stock, and installation queues; Owner/Manager see the portfolio view. The dashboard API omits finance totals from Technician and Operator payloads and operational/incident detail from Finance payloads. API middleware enforces both module visibility and write scope; only Owner and Manager can delete records. Technician and Operator records are restricted to their assigned branch; unassigned staff queries fail closed instead of exposing company-wide rows. The login screen has role shortcuts for trying each demo workspace.

The browser app has a localStorage-backed demo mode if the API/database is not reachable. Local demo data is stored in the current browser only; it is not a substitute for MongoDB persistence. With API access configured, the UI connects to the REST endpoints.

## Modules

Dashboard, Super Admin workspace, companies, shops, branches, employees, customers, inventory, sales, purchases, projects, installations, maintenance, quotations, suppliers, project plan, billing, payments, analytics, reports, and settings. The operational modules include search, status filters, sorting, pagination, CSV export, create/edit/delete flows, and status/workflow actions. The specialized reports, analytics, and settings screens are tailored to their business purpose rather than using a one-size-fits-all CRUD screen.

## API outline

- `POST /api/auth/bootstrap` (one-time Owner setup), `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/health`
- `POST /api/copilot` (JWT-protected and rate-limited; role/branch-scoped aggregate telemetry + alert context; optional OpenAI-compatible provider; falls back to explicit rules-based summaries when provider credentials are absent)
- `GET /api/dashboard/stats?days=7|30` (uses live telemetry when available; the dashboard date-range selector and Karachi-local greeting/date are dynamic; demo KPI fallback is labeled)
- `GET /api/telemetry`, `POST /api/telemetry` (JWT protected; validated; tenant/branch scoped; telemetry ingestion evaluates system-health alerts)
- `GET /api/alerts?status=open&severity=critical&page=1&limit=25` (Owner/Manager/Technician; tenant and technician-branch scoped)
- `PATCH /api/alerts/:id/acknowledge`, `PATCH /api/alerts/:id/resolve` (alert lifecycle actions; audited; resolve accepts `{ "note": "..." }`)
- `GET /api/users`, `POST /api/users`, `PUT /api/users/:id`, `DELETE /api/users/:id` (Owner/Manager only; deletion deactivates the account)
- `GET /api/audit` (Owner/Manager; tenant-scoped audit events)
- `GET /api/modules/:moduleKey` (supports `search`, `status`, `page`, `limit`, `sort`, `order`)
- `POST /api/modules/:moduleKey`
- `GET /api/options/customers` (customer names for form dropdowns)
- `PUT /api/modules/:moduleKey/:id`
- `DELETE /api/modules/:moduleKey/:id`

All module routes require a JWT bearer token. The API applies company scope to operational records, branch scope to Technicians and Operators, role restrictions to writes/deletes, per-module Zod and Mongoose validation, safe field cleanup, rate limiting on authentication, Helmet headers, and soft deletes for operational records. By default, telemetry health below 70% creates a warning incident and below 50% is critical; each company can change both levels. Repeated readings update the active incident, a healthy reading auto-resolves it, and a partial unique index prevents duplicate active incidents per tenant/branch/site/inverter. Owner, Manager, and assigned-branch Technician users can acknowledge or resolve incidents; these actions enter the audit trail. The dashboard alert center is connected to this API, with a clearly marked browser-local demo fallback. Companies, branches, users, audit events, and each operational area use separate Mongoose collections with typed fields and tenant/user/branch references. To move data created by an older build from the legacy `records` collection, back up MongoDB first, then run `npm run migrate`; the legacy collection is retained as a backup.

## AI Copilot

The dashboard includes an advisory Copilot for fleet energy, health, and alert questions. To enable an actual AI model, configure `AI_API_URL`, `AI_API_KEY`, and `AI_MODEL` in the API server environment (an OpenAI-compatible chat-completions endpoint); restart the API. Keep the key server-side and never expose it to the browser. When configured, the API sends tenant/branch-scoped aggregate telemetry and alert counts plus the user's question and up to six recent chat messages to that provider. No customer/employee database records are included in the supplied context, but user-entered text can contain sensitive data: choose a provider and retention policy approved by your organization, and do not enter personal/confidential information. Without provider configuration, Copilot uses a clearly labeled rules-based summary and is not a generative AI model. Responses are advisory only and cannot execute ERP changes. The endpoint is rate-limited.

## Before production

This repository is a functional foundation, not a compliance-certified ERP deployment. Before production, set secrets via a secret manager; disable or replace demo seeding and credentials; configure MongoDB replica sets/backups; enable TLS; add email invitation/password reset, MFA, audit/event retention, and OAuth provider credentials; review role permissions and data retention with your organization; and add automated integration/e2e tests. The sample dashboard includes example energy KPI values where no inverter telemetry integration is configured. Real device telemetry, accounting integrations, payment gateways, and regulatory tax rules require vendor credentials and domain-specific configuration.
