# Repository tree

The following is the tracked W3 layout (not a proposal). Generated output, dependencies, and private environment files are omitted.

```text
.
|-- .github/                     # CI, pull request template, review guidance
|-- backend/
|   |-- app.js, server.js        # Express application and listener
|   |-- config/, db.js, lib/     # Configuration, Prisma client and helpers
|   |-- routes/, services/       # Integrated catalog/copies/reservations
|   |-- middleware/
|   |-- src/
|   |   |-- config/, middlewares/
|   |   `-- modules/            # auth, users, books, copies, loans,
|   |                            # reservations, dashboard
|   |-- prisma/                 # schema, migrations, executable seed
|   |-- scripts/                # DB checks, smoke and test runners
|   `-- tests/{unit,integration,helpers}/
|-- frontend/
|   |-- src/{api,components,context,hooks,layouts,mocks,pages,routes,services,styles,test}/
|   |-- e2e/                    # Playwright scenarios and API startup
|   |-- playwright.config.ts
|   |-- vite.config.js
|   `-- vercel.json             # Vercel project root is frontend/
|-- database/                   # ERD and seed documentation, not duplicate schema
|-- deployment/                 # dev/test/demo/public-demo Compose, Nginx
|-- docs/                       # see docs/README.md
|-- pa/                         # phase submission documents and historical materials
|-- scripts/                    # report assembly and demo/evidence utilities
|-- tests/perf/                  # k6 search test
|-- package.json                # root command orchestration
|-- README.md
|-- TREE.md
|-- CONTRIBUTING.md
`-- AGENTS.md
```

## Source ownership

- PostgreSQL schema and migrations: [backend/prisma](backend/prisma/); conceptual model: [database](database/).
- The Express entrypoint registers both integrated and modular routers; inspect [app.js](backend/app.js) before changing endpoints. Route parity is a separate W3 task, not assumed.
- Frontend calls the shared [API client](frontend/src/api/client.js); fixtures are for explicitly enabled mock mode only.
- Historical PA3/PA4 source snapshots: Git tags `pa3-final` and `pa4-final`. Do not resurrect parallel application copies.
- Documentation map: [docs/README.md](docs/README.md).
