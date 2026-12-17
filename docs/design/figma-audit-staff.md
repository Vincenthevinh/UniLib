# W3-ND1 — Figma Audit Checklist: Staff/Admin

- Project: UniLib · T05 · PA5
- Owner: Nguyên (Frontend — Staff/Admin)
- Peer reviewer: Ánh (pending)
- Planned: D1 · 14/12/2026 · 2h docs. Audit performed on 18/12/2026 (ICT).
- Baseline: [main @ ba04a12c11132c15b16cff631d5215fe79820568](https://github.com/Vincenthevinh/UniLib/tree/ba04a12c11132c15b16cff631d5215fe79820568) (post-restructure; not a claim about the D1 snapshot).
- Scope: documentation only; no source, API, test, config or Figma changes.

## 1. Method and references

Reviewed the current repository tree, AppRouter, staff layouts, seven actual page components and six route entry wrappers. Visually compared the six Figma exports under [pa/PA2/img](../../pa/PA2/img) with the corresponding existing 1440×900 local preliminary captures under [docs/design/screens](screens). The six canonical SCR PNGs in the two directories have identical Git blob SHAs, so they are design mirrors, not independent implementation evidence. SCR-10 has only a preliminary capture. Source inspection validates structural findings against the baseline; the captures are historical evidence, not new screenshots of this SHA. No application or real-DB test was run.

References: [W2 API contract](../api/contract-w2.md), [PA4 TC list](../pa4/04a-tc-list.md), [PA3 screen specs](../pa3/06-ui-screen-specs.md), [PA3 screen flow](../pa3/06-ui-screen-flow.md). The supplied screen-spec document covers Reader screens (SCR-01/05/06/09/11), not the seven staff/admin screens; use the PA2 images, contract, TC list and current implementation for this audit.

Severity: **High** = key layout/workflow materially differs from the design; **Medium** = missing supporting control/column or notable visual mismatch; **Low** = minor styling/copy. A design gap is not automatically a functional defect. Priorities below are proposed for NC1/NC2/NC5, not a change to PA4 expected results. Verified means inspected in source/capture, not runtime Pass.

## 2. Screen-by-screen checklist

| Screen / route | Design | Existing implementation evidence | Result |
|---|---|---|---|
| SCR-02 /admin/users | [Figma](../../pa/PA2/img/SCR-02.png) | [capture](screens/SCR-02-user-management-LOCAL-PRELIMINARY.png), [AdminUsers.jsx](../../frontend/src/pages/admin/AdminUsers.jsx) | Checked — High |
| SCR-03 /librarian/catalog | [Figma](../../pa/PA2/img/SCR-03.png) | [capture](screens/SCR-03-book-catalog-management-LOCAL-PRELIMINARY.png), [LibrarianCatalog.jsx](../../frontend/src/pages/librarian/LibrarianCatalog.jsx) | Checked — High |
| SCR-04 /librarian/copies | [Figma](../../pa/PA2/img/SCR-04.png) | [capture](screens/SCR-04-copy-inventory-LOCAL-PRELIMINARY.png), [CopiesInventory.jsx](../../frontend/src/pages/librarian/CopiesInventory.jsx) | Checked — High |
| SCR-07 /librarian/borrow | [Figma](../../pa/PA2/img/SCR-07.png) | [capture](screens/SCR-07-circulation-borrow-LOCAL-PRELIMINARY.png), [CirculationBorrow.jsx](../../frontend/src/pages/librarian/CirculationBorrow.jsx) | Checked — High |
| SCR-08 /librarian/return | [Figma](../../pa/PA2/img/SCR-08.png) | [capture](screens/SCR-08-circulation-return-LOCAL-PRELIMINARY.png), [CirculationReturn.jsx](../../frontend/src/pages/librarian/CirculationReturn.jsx) | Checked — High |
| SCR-10 /librarian/holds | No official export | [capture](screens/SCR-10-hold-shelf-queue-LOCAL-PRELIMINARY.png), [HoldShelf.jsx](../../frontend/src/pages/librarian/HoldShelf.jsx) | Checked — Figma comparison blocked; open question |
| SCR-12 /librarian/overdue | [Figma](../../pa/PA2/img/SCR-12.png) | [capture](screens/SCR-12-overdue-monitoring-LOCAL-PRELIMINARY.png), [OverdueMonitoring.jsx](../../frontend/src/pages/librarian/OverdueMonitoring.jsx) | Checked — High |

### Shared shell (G-00)

- Medium: PA2 librarian sidebar has logo/icon navigation, highlighted item, bottom profile and common University Library Management header. Preliminary captures show text navigation, screen-ID labels, title-specific header, breadcrumb and sign-out. Preserve six librarian routes (including Hold Shelf, absent from the original sidebar image), RBAC, active route, logout, visible focus and responsive scrolling.
- Medium: primary buttons in preliminary captures use darker blue than the Figma accent; staff.css uses #215b92. Tables, row spacing, icons and badges are simplified. Align shared tokens/spacing instead of copying page CSS in NC1. SCR-02 Figma has top-only administration header; current AdminLayout uses StaffLayout with light sidebar and breadcrumb. Agree layout exception or match approved design without removing navigation/logout.

### SCR-02 — User management (G-02)

- Present: create form, role/status controls, account table, pagination, load/error/empty states. Source already has window.confirm for both changeRole and changeStatus; preserve and verify TC-08, do not assume confirmation is absent.
- High: Figma is list-first with top-right Create User action; implementation always shows create form above table. Figma search (name/username/email), role and status filters are absent; staffManagement.users sends only page/pageSize. Contract supports search, role, isActive; wire them when approved (NC1 layout, NC2 integration).
- Medium: Figma shows User ID, role/status badges, Edit and numbered pager; current table omits ID, uses inline role select, plain status and previous/next. Preserve activation of inactive account and confirmation, even if the design depicts disabled Deactivated action. Do not invent edit operations beyond authorized contract.
- Contract/TC: GET/POST /api/users, PATCH /api/users/:id and /status; current /:id/role is implemented by backend users.routes.js but not separately listed in frozen contract. Verify parity in NC2 rather than declaring API defect. TC-06–09, TC-40.

### SCR-03 — Book catalog (G-03)

- Present: keyword search, title/author/ISBN/category/year/copy counts, create/edit dialog, Copies link and delete confirmation, pagination, empty/error/loading feedback.
- High: design toolbar has category/year filters and Reset Filters; current search + Refresh only. Contract GET /api/books supports category and sort by year, not an exact publicationYear filter; don't simulate server-wide year filtering on one paginated page. Ask PM/BE if year filter must be supported.
- Medium: Figma table has cover, separate title and author, publisher and separate total/available columns, view/edit/delete icons; current combines title/author and counts, lacks cover and publisher columns, textual actions. Publisher is in contract; cover is not in listed response — do not fabricate cover data.
- Contract/TC: GET/POST /api/books, PATCH/DELETE /api/books/:id; preserve ISBN validation, BR-09 restrictions and link to SCR-04. TC-10–14, TC-19–22, TC-40.

### SCR-04 — Copy inventory (G-04)

- Present: paginated title selector/search, register/edit forms, barcode/status/shelf/notes table; decommission confirmation, disabled for circulating copies, load/error/empty feedback.
- High: missing selected-title summary card (cover/author/ISBN), Change book affordance and five counter cards (total, available, borrowed, reserved, damaged/lost). Current title search/select and plain copies heading replace these. Use actual title/copy data, never fixed design counts.
- Medium: no separate barcode/copy-ID search, Copy ID/Book Title table columns or physical-copy pagination in current component; status badges distinguish Available versus other states only. Design displays individual status colors; retain text and BR-09 disabled actions even if Figma shows enabled Decommission. Verify supported list shape before adding pagination/filtering.
- Contract/TC: GET /api/books/:id and GET/POST /api/books/:id/copies, PATCH/DELETE /api/copies/:id. TC-14–18, TC-40.

### SCR-07 — Checkout (G-07)

- Present: UUID reader lookup, overdue card, barcode entry/confirm, server errors, dueAt receipt and held-copy success indicator; blocked reader prevents submit when known.
- High: Figma has two side-by-side lookup cards and a separate loan-summary panel with checkout/due date 14-day display; current stacked reader/checkout panels lack separate copy lookup and pre-confirm loan summary. Current reader lookup calls overdue list (not profile or active-loan count) and truthfully reports unavailable fields. Design accepts reader ID/username/email and copy ID/barcode; frozen checkout uses reader UUID and barcode, has no dedicated librarian eligibility or copy-lookup endpoint in the listed contract.
- Medium: missing initial lookup placeholders and distinct search-copy button. Keep explicit unknown states and authoritative server dueAt; never present an empty overdue result as proof of eligibility or fabricate a loan date. Check feasible layout redesign and scope of any new endpoint with PM/BE.
- Contract/TC: GET /api/loans/overdue; POST /api/loans/checkout (readerId, barcode); BR-01, BR-02, BR-04, BR-08, BR-10; TC-05, TC-23–25, TC-36, TC-38, TC-40. NC3 covers UC-07 normal and exception.

### SCR-08 — Return (G-08)

- Present: barcode, Good/Damaged/Lost, notes, submit, error/loading and receipt with copy status and hold message.
- High: Figma has search/scan borrowed copy panel, loan-information panel, separate condition assessment and timestamp; current one-row form directly submits return and shows loan information only after response. No dedicated pre-return loan lookup endpoint for librarian in listed contract; no mock data or client-side change to copy state.
- Medium: Figma Good/Damaged buttons versus current dropdown with Lost. Preserve Lost (TC-27), notes and backend return timestamp; align control style and disabled state without removing valid conditions. Use server status Available/Reserved/Damaged/Lost and hold expiry, never fake FIFO.
- Contract/TC: POST /api/loans/return (barcode, condition, conditionNotes); BR-07/08, TC-26/27, TC-32/34, TC-40. NC3 covers UC-08 normal and FIFO alternative.

### SCR-10 — Hold Shelf & Queue (G-10; open design)

- Present: title filter, Ready hold table (title/reader/barcode/shelf/readyAt/expiresAt/remaining), Pending FIFO queue (position/reader/requestedAt), refresh, loading/error/empty handling. The preliminary image demonstrates empty Ready list and populated Pending list; it does not demonstrate countdown or expiry.
- No official SCR-10 Figma in pa/PA2/img or docs/design/screens; only LOCAL-PRELIMINARY. Do not mark design parity Pass. Open question for Ánh/PM: approve existing layout or provide official Figma export, including populated Ready state and 72h expiry, before visual changes. Do not invent pickup/cancel actions or change server state from countdown.
- Contract/TC: GET /api/reservations/queue (optional titleId), BR-07/08, TC-25/27/32–34/40. Verify server-provided expiry and refresh with isolated test data in subsequent tasks.

### SCR-12 — Overdue monitoring (G-12)

- Present: overdue table with reader/email, barcode/shelf, title, due date, numeric late-days sort ascending/descending, refresh, loading/empty/error handling.
- High: Figma has four summary cards (total loans, distinct readers, 1–7 days, >7 days), search reader name/ID, range/status filter, Export, paginated table. Current has only sort, refresh and one table. Summaries/search may be derived from full contract response only when complete; Export may be outside frozen scope, so seek PM approval and do not add PII export by default.
- Medium: Figma has separate reader ID/name, phone, copy ID and status/restriction badge. Current combines reader display, barcode/shelf, lacks phone and restriction badge; contract supplies email and nested IDs, not phone. Preserve BR-04 semantics, don't generate phone or expose extra contact data.
- Contract/TC: GET /api/dashboard/overdue (contract-supported alias of /api/librarian/overdue and /api/loans/overdue); TC-36/37/40.

## 3. Duplicate-page removal plan (NC1 only)

All six pairs below are present in the baseline. These are **thin compatibility re-exports**, not six independently implemented screens. AppRouter currently lazy-imports the shorter names; deleting them directly breaks routing. Keep the implementation files and update imports first in NC1, then verify all other imports/tests/mocks and remove wrappers only if unused.

| Route | Current router entry — candidate to remove after retarget | Real implementation — keep |
|---|---|---|
| /admin/users | frontend/src/pages/admin/Users.jsx | frontend/src/pages/admin/AdminUsers.jsx |
| /librarian/catalog | frontend/src/pages/librarian/Catalog.jsx | frontend/src/pages/librarian/LibrarianCatalog.jsx |
| /librarian/copies | frontend/src/pages/librarian/Copies.jsx | frontend/src/pages/librarian/CopiesInventory.jsx |
| /librarian/borrow | frontend/src/pages/librarian/Borrow.jsx | frontend/src/pages/librarian/CirculationBorrow.jsx |
| /librarian/return | frontend/src/pages/librarian/Return.jsx | frontend/src/pages/librarian/CirculationReturn.jsx |
| /librarian/overdue | frontend/src/pages/librarian/Overdue.jsx | frontend/src/pages/librarian/OverdueMonitoring.jsx |

HoldShelf.jsx has no paired wrapper in the inspected tree; retain it. Reader Catalog.jsx is unrelated; do not remove. Preserve paths and role boundaries in AppRouter. Before deleting, run a repo-wide reference search (including tests), build and route smoke; no deletion in ND1.

## 4. Acceptance and reviewer checklist

- [x] 7/7 staff/admin screens inspected (6 Figma comparisons + 1 documented open design).
- [x] 6/6 wrapper/implementation pairs verified; candidate removal plan provided.
- [x] Contract/TC references and proposed severity for downstream tasks documented.
- [x] No code or test modifications in ND1.
- [ ] Ánh cross-review: confirm classification, approved shell exception and SCR-10 reference.
- [ ] NC1: confirm screenshots at 1440px/1024px against approved design, review keyboard/focus/contrast and no clipping; preserve TC behavior.
- [ ] NC2/NC3/NC5: real API integration, E2E and state regression; only mark Pass with actual evidence.

No runtime API failure was exercised in this docs-only audit; no api-defect issue was opened. If NC2 observes a reproducible mismatch against contract, file api-defect with endpoint, sanitized request/response, expected behavior and baseline SHA. Do not change expected output to accommodate a bug.

**Result:** ND1 document acceptance met; review and merge pending. No assertion that deployed UI or tests pass.
