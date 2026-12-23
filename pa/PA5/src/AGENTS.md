# UniLib repository instructions

These rules apply across the repository. Read [TREE.md](TREE.md) and [CONTRIBUTING.md](CONTRIBUTING.md) before editing.

- Work only within the assigned WBS/task. PA5 scope is F01-F07; no unapproved schema, UI, or contract changes. Verify before adding fixes or tests.
- Canonical source is backend/ and frontend/. Prisma migrations and seed are in backend/prisma/. Do not edit historical phase copies or recreate them.
- Inspect backend/app.js for /api and /api/v1 routing; preserve [contract-w2](docs/api/contract-w2.md). Report API mismatches as api-defect issues; do not mask them with frontend mock fallback.
- Keep authentication, RBAC, transactional inventory/loan/reservation consistency and FIFO/72h behavior intact. Use isolated test database and fixtures; never run resets on production or shared demo data.
- Use npm lockfiles and existing Jest, Supertest, Vitest, Playwright and ESLint commands from CONTRIBUTING.md. Report actual test output, SHA and any skipped checks. A local test does not prove public release or Actions success.
- Code and docs are separate W3 tasks/PRs. Write assigned PA5 sections in docs/pa5/; the PM assembles pa/PA5/T05-PA5.docx. Handoffs live in docs/reports/W3/.
- Preserve existing changes and files outside task scope; do not force-push, auto-merge, invent historical meeting attendance, or claim unverified completion.
- Do not commit passwords, secret keys, personal data or private .env files. Redact evidence and record meaningful AI contribution.
- Follow peer review and CI gate in [.github/copilot-instructions.md](.github/copilot-instructions.md) and [CONTRIBUTING.md](CONTRIBUTING.md).
