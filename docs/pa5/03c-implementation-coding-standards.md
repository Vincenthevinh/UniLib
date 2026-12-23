## Coding Standards and Code Review

* **Owner:** Trần Hà Anh Quân (24127228 — Fullstack Developer / Tech Lead)
* **Evidence date:** 23/12/2026

### Repository conventions

| Category | Convention / observed example | Enforcement / status |
|---|---|---|
| Structure | Backend code is under `backend/`; frontend code and E2E are under `frontend/`; Prisma is under `backend/prisma/`. | Observed in [TREE.md](../../TREE.md); CI checks the layout. |
| File naming | React components use PascalCase (`Catalog.jsx`); Playwright specs use `<uc>-<name>.spec.ts`; backend modules use lower-case files. | Observed in [`frontend/src`](../../frontend/src), [`frontend/e2e`](../../frontend/e2e), [`backend/src`](../../backend/src). |
| JavaScript | ES modules (`"type": "module"`), `const`/`let`, async/await and named exports are used in source and tests. | Observed in both package manifests and source. |
| React | Components are PascalCase; hooks use `useX`; shared API calls go through [`frontend/src/api/client.js`](../../frontend/src/api/client.js). | Observed; no separate naming rule was found. |
| Formatting | Existing source uses two-space indentation and semicolons in JS/JSX; no repository Prettier configuration was found. | Observed, not separately enforced. |
| Linting | Backend and frontend each expose `npm run lint` using ESLint 9 flat config. | Enforced by [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml); current CI passed. |
| Errors/API | Backend routes validate and return structured errors; frontend uses the shared API client and explicit mock mode. | Observed in source and constrained by [`docs/api/contract-w2.md`](../api/contract-w2.md). |
| Tests | Jest backend tests, Vitest frontend tests, and Playwright E2E specs; disposable PostgreSQL for integration/E2E. | Enforced by package scripts and CI jobs. |
| Git | Conventional Commit prefixes and separate CODE/DOCS PRs are required by [`CONTRIBUTING.md`](../../CONTRIBUTING.md). | Documented/reviewed; not a machine check. |
| Security | Real credentials, tokens, private `.env` files and PII must not be committed; E2E uses synthetic seed data. | Repository guidance and CI configuration; observed in E2E fixtures. |
| Accessibility | E2E assertions use accessible roles/labels and the UI contains accessible state messaging. | Observed in E2E specs; no dedicated accessibility CI gate was found. |

### GitHub PR statistics

Scope: all repository pull requests, refreshed from the public GitHub PR listing and review-state searches on 23/12/2026. GitHub reports 106 closed PRs and 1 open PR (#177), for 107 total; 104 closed PRs match `is:merged` and 2 match `-is:merged`. The review audit covered the complete 107-PR set, not only the 37 PRs returned by `review:approved`. Exact submitted-review event totals could not be verified because the unauthenticated REST API is rate-limited; they are not invented below.

| Metric | Count | Evidence / interpretation |
|---|---:|---|
| Total PRs | 107 | [All PRs](https://github.com/Vincenthevinh/UniLib/pulls): 106 closed + 1 open |
| Open PRs | 1 | [Open PR search](https://github.com/Vincenthevinh/UniLib/pulls?q=is%3Apr+is%3Aopen) — PR #177 |
| Merged PRs | 104 | [Merged PR search](https://github.com/Vincenthevinh/UniLib/pulls?q=is%3Apr+is%3Aclosed+is%3Amerged) |
| Closed without merge | 2 | [Unmerged closed PR search](https://github.com/Vincenthevinh/UniLib/pulls?q=is%3Apr+is%3Aclosed+-is%3Amerged) |
| PRs with an approved-review state | 37 PRs; this is a filtered subset, not the AC-03 audit scope | [Approved-review search, page 1](https://github.com/Vincenthevinh/UniLib/pulls?q=is%3Apr+is%3Aclosed+review%3Aapproved) and [page 2](https://github.com/Vincenthevinh/UniLib/pulls?q=is%3Apr+is%3Aclosed+review%3Aapproved&page=2) |
| Total submitted reviews | NOT VERIFIED | REST API rate limit; no fabricated count |
| Approved reviews | NOT VERIFIED as review count | 37 PRs with an approval state, not a count of approval events |
| Changes requested reviews | 0 PRs in GitHub search; event count not verified | [Changes-requested search](https://github.com/Vincenthevinh/UniLib/pulls?q=is%3Apr+is%3Aclosed+review%3Achanges_requested) |
| Commented reviews | 0 PRs in GitHub search; event count not verified | [Commented-review search](https://github.com/Vincenthevinh/UniLib/pulls?q=is%3Apr+is%3Aclosed+review%3Acommented) |

### Review evidence

The complete 107-PR set was checked, including PRs with no approved review, across inline/file-review views, submitted-review bodies/events, Conversation comments containing technical review text, and changes-requested/commented review filters. The two pages of 37 approved-review PRs were only one subset of that audit. Representative checks included [PR #136](https://github.com/Vincenthevinh/UniLib/pull/136) and its [reviewed diff](https://github.com/Vincenthevinh/UniLib/pull/136/files/d65f4eb64a77b2918e43ccb0319529fc7ac237b5), [PR #144](https://github.com/Vincenthevinh/UniLib/pull/144), [PR #145](https://github.com/Vincenthevinh/UniLib/pull/145), [PR #171](https://github.com/Vincenthevinh/UniLib/pull/171), and [PR #175](https://github.com/Vincenthevinh/UniLib/pull/175). The accessible records contained author/maintainer Conversation text, empty approval events, or CI annotations; no reviewer-authored technical comment with a direct comment/review permalink and concrete code-improvement advice was found. AC-03 therefore remains **BLOCKED**. No requirement for a post-review commit is being inferred, and no fictional example or resolution claim is included.
