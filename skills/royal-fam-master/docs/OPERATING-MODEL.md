# Operating Model

Flow: Collect -> Validate provenance -> Analyze -> Draft -> Quality review -> Human approval -> Publish/contact -> Measure -> Report.

Every customer-owned record and job must carry a tenant/customer identifier. Enforce authorization in backend/database, not only UI. Never mix customers' analytics, credentials, comments, or leads.

24/7 execution requires a deployed worker, scheduler, durable queue, persistent database, secrets manager, retry/dead-letter handling, monitoring, alerts, cost budgets, and backups. A frontend deployment alone is not a complete autonomous system.

Approval required for publishing, sending messages, contacting leads, changing permissions, spending money, deleting data, migrations, and production deployment.
