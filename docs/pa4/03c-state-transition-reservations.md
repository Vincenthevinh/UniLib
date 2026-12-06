# 3.3 State Transition Testing - Reservations FIFO and Holds

**Owner:** Tran Ha Anh Quan (24127228) | **Task:** Q3-W2 | **Scope:** F06, UC-10/11, SCR-09/10/11, BR-04..08, NFR-05

## State model

Persisted states: Pending, Ready, Fulfilled, Cancelled, Expired. Pending is queued; Ready means a specific copy is Reserved for 72 hours. All terminal states are immutable through normal reservation operations.

| ID | From | Event / guard | To | Copy and loan oracle |
| --- | --- | --- | --- | --- |
| ST-R1 | None | Active Reader, no overdue/same-title loan/duplicate, fewer than 2 active holds, zero Available and at least 1 circulating copy | Pending | No new Loan; no held copy; FIFO timestamp then UUID |
| ST-R2 | Pending | Eligible first in FIFO, return/expiry/cancel releases a circulating copy | Ready | Copy Reserved, heldCopyId assigned, readyAt=T, expiresAt=T+72h |
| ST-R3 | Pending | Owner cancels | Cancelled | Copy unchanged; remaining queue positions recomputed |
| ST-R4 | Ready | Owner cancels before deadline | Cancelled | Next eligible Pending becomes Ready or copy Available atomically |
| ST-R5 | Ready | Eligible assigned Reader checkout before deadline | Fulfilled | One active Loan, copy Borrowed, dueAt=checkout+14d |
| ST-R6 | Ready | Clock at or after expiry | Expired | Next eligible Pending becomes Ready for a fresh 72h or copy Available |
| ST-R7 | Pending | Reader now inactive/overdue/already borrows same title | Pending | Skip for allocation, preserve FIFO timestamp; next eligible selected |
| ST-R8 | Terminal | Cancel/pickup/sweep repeated | Same | Reject mutation (409) or no-op sweep |
| ST-R9 | Ready | Other Reader attempts pickup or deadline passed | Ready until sweep | 409; no loan/copy mutation |
| ST-R10 | None | Duplicate, third active reservation, overdue, available copy, or no circulating copy | None | 422 corresponding contract code; no rows created |

ST-R7 disposition is not frozen by PA2 UC-08. Implementation preserves Pending (does not silently cancel); BA/PM must confirm this policy. Pickup rechecks eligibility through LoanService. If only ineligible entries remain, the copy may become Available; those entries wait for a later allocation or reader cancellation.

## Sequence coverage

| Sequence | Expected outcome | Evidence |
| --- | --- | --- |
| Place A then B; return; cancel Ready A; B picks up | Pending A/B -> Ready A -> Cancelled A + Ready B -> Fulfilled B, one active loan | Q3 live integration |
| Place two simultaneous same-title requests; then compete for second active slot | One accepted per race; duplicate/limit 422; max 2 active | Q3 live integration |
| Before deadline (T-1ms), at T, duplicate sweep | No expiry before T; pickup at T rejected; expiry exactly at T; next deadline T+72h; idempotent | Q3 live integration |
| First Pending becomes inactive; expire current Ready | Ineligible first stays Pending; next eligible Ready | Q3 live integration |
| Cancel only Ready; repeat cancel | Available copy; terminal Cancelled remains; 409 | Q3 live integration |
| Competing checkout/return and hold allocation | Consistent copy/loan/hold states after commit | W1/V2 real DB regression |
| Cancel Pending; tied createdAt; overdue head; no eligible queue; damaged return | Verify all guards, stable tie-break, no allocation of damaged copy | Additional planned PA4 cases |

## Invalid transition checks and invariants

Verify Ready requires exactly one allocated copy and deadline; a copy cannot have active Loan and Ready hold simultaneously; at most one Ready hold per copy and one active reservation per Reader/title (partial unique indexes). Actor identity is derived from token even through legacy aliases. Other Reader cannot read or cancel another Reader's hold. Check terminal state immutability, transaction rollback on failed pickup, and queue positions (Pending 1-based; others 0).

Use real PostgreSQL test DB and fixed clock for expiry boundaries. Observe actual committed rows after concurrent requests, not only HTTP status. Keep detailed TC numbering for the consolidated PA4 list. No claim of exhaustive concurrency coverage or UAT.
