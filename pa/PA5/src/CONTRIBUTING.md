# Contributing to UniLib

## Workflow

1. Agree on the WBS/task ID, owner and expected acceptance criteria on the [project board](https://github.com/users/Vincenthevinh/projects/1).
2. Fetch and branch from current main: `git fetch origin`, then `git switch -c w3/<task>-<short-name> origin/main`.
3. Keep code/test and report-only tasks in separate PRs. Avoid editing another owner's PA5 section or the compiled Word document before PM assembly.
4. Make small Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`) that identify the task. Include requirement/TC IDs and evidence when applicable.
5. Run relevant checks below, inspect `git diff --check`, push and open a PR against main using the [PR template](.github/PULL_REQUEST_TEMPLATE.md).
6. Request peer review; CI passing is not a substitute for review. For stacked PRs, ensure the final child commit actually reaches main. Do not auto-merge or rewrite shared history.

## Checks (repository root)

```sh
npm ci
npm --prefix backend ci
npm --prefix frontend ci
docker compose -p unilib-a4 -f deployment/docker-compose.test.yml up -d --wait
npm run lint
npm --prefix backend run test:coverage
npm --prefix backend run test:integration
npm --prefix frontend run test:coverage
npm --prefix frontend run build
npx playwright install chromium
npm run test:e2e -- uc01-login uc07-checkout uc08-return uc10-reserve --repeat-each=2
docker compose -p unilib-a4 -f deployment/docker-compose.test.yml down
```

Run database-mutating suites sequentially, only against the disposable `unilib_test` DB. See [README](README.md) for environments. For docs-only changes check relative links, commands and referenced evidence; do not present local success as new CI proof.

## Engineering rules

- Preserve the frozen [API contract](docs/api/contract-w2.md), [requirements IDs](docs/pa2/00-id-registry.md), [TC list](docs/pa4/04a-tc-list.md) and business rules. File an `api-defect` issue for mismatch instead of changing expected results.
- Protect routes with role/ownership checks, validate inputs, maintain unique/FK constraints and transaction/row-lock invariants.
- Reuse shared frontend API client; preserve Figma screen IDs, loading/empty/error states and accessibility. Mock mode is explicit, never fallback on failed real requests.
- Never commit real credentials, tokens, private .env files, node_modules, coverage output or personal test data. Use synthetic seed data and isolated environments.
- Include reproducible commands, actual results, associated SHA and PR/issue links in handoff reports. Record meaningful AI assistance and human review separately.

See [AGENTS.md](AGENTS.md) for agent/reviewer rules and [docs/README.md](docs/README.md) for evidence locations.
