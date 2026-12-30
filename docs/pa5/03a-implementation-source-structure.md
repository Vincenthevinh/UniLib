## Source Code and Structure

**Owner:** Trần Hà Anh Quân — W3-QD3. Planned D5 (18/12/2026); prepared 23/12/2026.

Repository: [Vincenthevinh/UniLib](https://github.com/Vincenthevinh/UniLib). Verified baseline: [6dcdc2b](https://github.com/Vincenthevinh/UniLib/commit/6dcdc2b05798cf8dbd14c4cadb2108a198529d1c). PA5 release tag: [v1.0.0-pa5](https://github.com/Vincenthevinh/UniLib/releases/tag/v1.0.0-pa5) at 4fed2a3; [tag CI PASS](https://github.com/Vincenthevinh/UniLib/actions/runs/51331615924). This release predates the later DEF-01 remediation. The historical tags are pa3-final and pa4-final.

The implementation follows the [PA3 layered modular monolith](../pa3/architecture.md): React SPA → HTTPS JSON API → Express middleware/routes → application services → Prisma and PostgreSQL 16. JWT/RBAC protects server routes; transactional row locks maintain loan, inventory and reservation consistency. The expiry timer runs inside the backend process.

| Tracked directory | PA3 mapping and responsibility |
|---|---|
| [frontend/src](../../frontend/src) | Presentation: pages, layouts, components, routes, auth context, shared API client and explicit test/mock fixtures. |
| [backend/app.js](../../backend/app.js), [backend/server.js](../../backend/server.js) | API composition and HTTP listener. Both integrated and modular routers are registered; preserve the frozen API contract. |
| [backend/routes](../../backend/routes), [backend/middleware](../../backend/middleware), [backend/src/modules](../../backend/src/modules) | HTTP routing, access control, input validation and feature modules. |
| [backend/services](../../backend/services), [backend/src/modules](../../backend/src/modules) | Application/business logic for catalog, inventory, search, reservations, users, circulation and dashboard. |
| [backend/prisma](../../backend/prisma), [backend/db.js](../../backend/db.js) | Data access, schema, migrations and deterministic seed. Prisma and SQL transactions implement persistent constraints. |
| [database](../../database) | Design documentation and ERD; not a second executable schema. |
| [deployment](../../deployment), [.github/workflows](../../.github/workflows) | Compose environments and Render configuration; automated CI. Target deployment is Vercel + Render + PostgreSQL; provisioning is separately verified by VC4. |
| [backend/tests](../../backend/tests), [frontend/e2e](../../frontend/e2e), [tests/perf](../../tests/perf) | Unit/API/integration, system and load test code. Frontend component tests are colocated under src. |
| [docs](../README.md), [pa](../../pa) | Phase documentation, traceability, evidence, submission documents. |

Build and configuration: follow the [README](../../README.md), [TREE](../../TREE.md) and [CONTRIBUTING](../../CONTRIBUTING.md). Install Node 22 dependencies from each lockfile, start PostgreSQL, configure environment variables without committing credentials, migrate/seed the isolated DB, start backend and Vite frontend. Production frontend build: `npm --prefix frontend run build`. Test commands and local environment configuration are documented in CONTRIBUTING. [W3-QC1](../reports/W3/W3-QC1.md) and [W3-QD1](../reports/W3/W3-QD1.md) describe the restructure and documentation handoff.
