# PA4 — UI State Test Conditions (SCR-01..SCR-12)

Nguồn screen inventory chính thức: `pa/PA2/screen-inventory.md`. Đây là test design, không phải kết quả PASS; trạng thái thực tế chỉ được đánh dấu sau khi thực hiện verification.

| TC ID | Screen | UI State | Precondition / Trigger | Expected Behavior | Reference |
|---|---|---|---|---|---|
| UI-01 | SCR-01 Authentication & Login | Loading | Submit valid credentials | Login action is disabled, progress is announced, duplicate submit is prevented | AC-F01-01, NFR-06 |
| UI-02 | SCR-01 Authentication & Login | Error | Invalid credentials or inactive account | Generic invalid-login or specific inactive-account message; no token is stored | AC-F01-02 |
| UI-03 | SCR-01 Authentication & Login | Success | Valid Reader/Librarian/Administrator login | Correct role landing route is shown | AC-F01-01 |
| UI-04 | SCR-01 Authentication & Login | Empty | Login form before input | Labeled empty fields and actionable validation guidance are shown | NFR-06 |
| UI-05 | SCR-01 Authentication & Login | Disabled | Required fields invalid or request pending | Submit is disabled with accessible reason/state | NFR-06 |
| UI-06 | SCR-02 Administrator User Management | Loading | Open user list or refresh | Table loading state is announced without exposing stale rows as current | FR-F01-04 |
| UI-07 | SCR-02 Administrator User Management | Empty | No users match filter | Clear empty-state message and reset/filter action are available | FR-F01-04 |
| UI-08 | SCR-02 Administrator User Management | Error | User list or mutation API fails | Safe error message and retry/recovery action are shown | NFR-08 |
| UI-09 | SCR-02 Administrator User Management | Success | Users load or create/update succeeds | Current rows/status and success feedback are rendered | AC-F01-04 |
| UI-10 | SCR-02 Administrator User Management | Disabled | Mutation pending or unauthorized role | Mutation controls are disabled; unauthorized access is blocked | NFR-04 |
| UI-11 | SCR-03 Librarian Book Catalog Management | Loading | Open catalog or search | Loading state is announced; actions do not submit stale data | FR-F02-01..04 |
| UI-12 | SCR-03 Librarian Book Catalog Management | Empty | No title matches query | Empty state explains how to broaden search or create a title | FR-F02-01 |
| UI-13 | SCR-03 Librarian Book Catalog Management | Error | Catalog or CRUD request fails | Safe business error is shown with retry where applicable | BR-09 |
| UI-14 | SCR-03 Librarian Book Catalog Management | Success | Catalog or mutation succeeds | Updated title/counters appear and success feedback is accessible | FR-F02-04 |
| UI-15 | SCR-03 Librarian Book Catalog Management | Disabled | Reader opens staff route or mutation is pending | Route/action is blocked or disabled with role-safe feedback | NFR-04 |
| UI-16 | SCR-04 Book Copy Inventory Management | Loading | Select title or refresh copies | Copy list loading is announced | FR-F03-01 |
| UI-17 | SCR-04 Book Copy Inventory Management | Empty | Title has no copies | Empty state explains add-copy action | FR-F03-01 |
| UI-18 | SCR-04 Book Copy Inventory Management | Error | Copy CRUD fails or duplicate barcode occurs | Validation/business error identifies the cause without stack trace | FR-F03-04, BR-09 |
| UI-19 | SCR-04 Book Copy Inventory Management | Success | Copy is added or metadata saved | Current barcode/shelf/status is rendered | FR-F03-02 |
| UI-20 | SCR-04 Book Copy Inventory Management | Disabled | Copy is Borrowed/Reserved or request pending | Unsafe status/decommission action is disabled with reason | FR-F03-03..04 |
| UI-21 | SCR-05 Catalog Search & Browse | Loading | Search/filter/sort/page request is pending | Skeleton results are announced; stale/aborted response cannot overwrite current query | FR-F04-01..04 |
| UI-22 | SCR-05 Catalog Search & Browse | Empty | Query returns no titles | Clear no-results message and adjustment guidance are shown | AC-F04-03 |
| UI-23 | SCR-05 Catalog Search & Browse | Error | Catalog request fails | ErrorBanner and retry are keyboard accessible | NFR-08 |
| UI-24 | SCR-05 Catalog Search & Browse | Success | Titles return | Cards show metadata/availability; URL query and pagination reflect current state | AC-F04-01..04 |
| UI-25 | SCR-05 Catalog Search & Browse | Disabled | Search request pending | Relevant controls prevent duplicate or stale actions while remaining labeled | NFR-06 |
| UI-26 | SCR-06 Book Title Detail & Availability | Loading | Direct navigation, refresh, or title change | SkeletonDetail and `aria-busy` are shown | FR-F02-04, NFR-02 |
| UI-27 | SCR-06 Book Title Detail & Availability | Empty | API returns no active title | Not-found empty state is shown; no Reserve action is exposed | FR-F04-03 |
| UI-28 | SCR-06 Book Title Detail & Availability | Error | Detail API fails | ErrorBanner and retry are shown; stale response is ignored | NFR-08 |
| UI-29 | SCR-06 Book Title Detail & Availability | Success | Detail API succeeds | API counters, shelf locations, copy rows and metadata are rendered | FR-F02-04, FR-F04-03 |
| UI-30 | SCR-06 Book Title Detail & Availability | Disabled | `Available > 0`, unknown availability, BR-04/06 restriction | Reserve is disabled with keyboard-readable reason; never enabled from incomplete data | BR-04/05/06 |
| UI-31 | SCR-07 Circulation Desk — Borrow | Loading | Reader/copy eligibility or checkout pending | Loading state and duplicate-submit prevention are announced | FR-F05-01..03 |
| UI-32 | SCR-07 Circulation Desk — Borrow | Empty | No reader/copy lookup result | Clear lookup empty state and next action are shown | FR-F05-01 |
| UI-33 | SCR-07 Circulation Desk — Borrow | Error | BR-01/04/08 or network error | Specific safe business message is shown; no loan is claimed | BR-01/04/08 |
| UI-34 | SCR-07 Circulation Desk — Borrow | Success | Checkout succeeds | Loan/due date/copy state comes from backend | FR-F05-03 |
| UI-35 | SCR-07 Circulation Desk — Borrow | Disabled | Ineligible reader/copy or pending checkout | Confirm is disabled with reason | BR-01/04 |
| UI-36 | SCR-08 Circulation Desk — Return | Loading | Return request pending | Submit is disabled and progress is announced | FR-F05-04..05 |
| UI-37 | SCR-08 Circulation Desk — Return | Empty | Barcode not found | Clear not-found state and correction guidance are shown | FR-F05-04 |
| UI-38 | SCR-08 Circulation Desk — Return | Error | Invalid barcode/condition or server error | Safe error identifies recovery; no false return success | BR-08 |
| UI-39 | SCR-08 Circulation Desk — Return | Success | Return succeeds | Backend result shows copy state and hold-routing information when present | FR-F05-05 |
| UI-40 | SCR-08 Circulation Desk — Return | Disabled | Request pending or invalid form | Confirm is disabled until valid and not pending | NFR-06 |
| UI-41 | SCR-09 Book Reservation Modal / Confirmation | Loading | Confirm reservation submitted | Confirm/close actions are disabled; progress is announced | FR-F06-01..03 |
| UI-42 | SCR-09 Book Reservation Modal / Confirmation | Empty | Modal opened with incomplete title data | Safe placeholder/validation is shown; no invalid request is sent | NFR-08 |
| UI-43 | SCR-09 Book Reservation Modal / Confirmation | Error | BR-04/05/06, duplicate, network or server failure | Error code maps to specific safe message; modal remains open for recovery | BR-04/05/06 |
| UI-44 | SCR-09 Book Reservation Modal / Confirmation | Success | POST succeeds | Actual reservation ID/queue position is shown; detail is refetched | AC-F06-01, BR-07 |
| UI-45 | SCR-09 Book Reservation Modal / Confirmation | Disabled | Pending submit or backend restriction | Confirm is disabled; focus trap, Esc and keyboard controls remain correct | NFR-06 |
| UI-46 | SCR-10 Librarian Hold Shelf & Reservation Queue | Loading | Queue refresh | Queue loading is announced | FR-F06-03..05 |
| UI-47 | SCR-10 Librarian Hold Shelf & Reservation Queue | Empty | No pending/ready holds | Empty state distinguishes no queue from API failure | BR-07/08 |
| UI-48 | SCR-10 Librarian Hold Shelf & Reservation Queue | Error | Queue/pickup request fails | Safe error and retry are shown | NFR-08 |
| UI-49 | SCR-10 Librarian Hold Shelf & Reservation Queue | Success | Queue loads or pickup succeeds | FIFO position, status and expiry are backend values | BR-07/08 |
| UI-50 | SCR-10 Librarian Hold Shelf & Reservation Queue | Disabled | Pickup unavailable or request pending | Invalid/pending actions are disabled with reason | BR-08 |
| UI-51 | SCR-11 Reader Personal Dashboard | Loading | Dashboard refresh | Loan/reservation skeleton is announced | FR-F07-01 |
| UI-52 | SCR-11 Reader Personal Dashboard | Empty | No loans/reservations | Separate empty states explain each list | FR-F07-01 |
| UI-53 | SCR-11 Reader Personal Dashboard | Error | Dashboard/renew/cancel fails | Safe error and retry/recovery are shown | BR-03/04 |
| UI-54 | SCR-11 Reader Personal Dashboard | Success | Dashboard loads or renewal/cancel succeeds | Current due dates, reservation queue/status and success feedback are shown | FR-F05-06, FR-F07-01 |
| UI-55 | SCR-11 Reader Personal Dashboard | Disabled | Renewal/cancel ineligible or pending | Action disabled with reason; no duplicate mutation | BR-03/04 |
| UI-56 | SCR-12 Librarian Overdue & Circulation Monitoring | Loading | Overdue list refresh | Loading state is announced | FR-F07-03 |
| UI-57 | SCR-12 Librarian Overdue & Circulation Monitoring | Empty | No overdue loans | Clear no-overdue message is shown | FR-F07-03 |
| UI-58 | SCR-12 Librarian Overdue & Circulation Monitoring | Error | Overdue API fails | Safe error and retry are shown | BR-04 |
| UI-59 | SCR-12 Librarian Overdue & Circulation Monitoring | Success | Overdue list loads | Reader contact, title/copy and server-calculated late days are shown | AC-F07-02 |
| UI-60 | SCR-12 Librarian Overdue & Circulation Monitoring | Disabled | Reader role or pending filter/export | Unauthorized route/actions are blocked; pending controls cannot duplicate requests | NFR-04/06 |

## A3-specific verification checklist

- SCR-06: UI-26..30 cover SkeletonDetail, detail error/retry, API counters/shelf locations, BR-05 disabled state and unknown-data safety.
- SCR-09: UI-41..45 cover 72-hour copy-hold explanation, submit loading, business errors, backend queue position, focus trap, Esc and keyboard-only confirmation.
- No row above is a test result. Evidence must record the actual browser/test command, data state and result.
