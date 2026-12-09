# N6 rehearsal — SYS-F3 / SYS-F5 (deploy)

Status: N6 full Staff UI NOT RUN / BLOCKED. Q6 reports isolated Docker HTTP F3/F5 PASS twice and browser Librarian landing/Admin list PASS twice; not the full Staff UI mutation sequence. Q6 local URL `http://127.0.0.1:18082` is loopback on Quân’s host, not public. Source: `../03h-e2e-scenarios.md` and `../../../src/server/README.md` fixture table F3/F5. No approved deploy URL, disposable tenant/database or permission to mutate shared deploy has been verified. Docker unavailable on Nguyên's PC per N5. Vinh must identify a safe rehearsal deployment and confirm data isolation. No reset/seed against shared demo or production. Use separate browser contexts, do not record credentials/JWT or personal data in evidence. Record FE/BE revision and real API mode before rehearsal.

## Preflight

- Record approved FE URL, API URL, deployed commit/build, timestamp, browser/viewport (1024/1440/1920 where possible), fixture IDs and owner approval. Confirm FE is real API, not mock, verify network responses, no token exposure. Login as librarian1/admin using team-approved demo credentials, not assumed deployment passwords.
- Verify seed-like states by read-only queries/UI. If actual deployment differs, use disposable equivalents approved by owner. Do not force fixture state on shared DB. If no safe fixture, mark BLOCKED.

## Flow #3 — checkout → return → FIFO (SYS-F3)

| Step | Action | Expected / evidence | Result |
|---|---|---|---|
| F3-01 | Librarian login; open /librarian/borrow | SCR-07, correct role, no privileged admin navigation | NOT RUN |
| F3-02 | Lookup eligible reader6 using actual UUID, checkout UNI-002-02 (Available) once | POST /api/loans/checkout {readerId,barcode}; 201, loan ID, dueAt checkout +14 days, Borrowed; reader dashboard confirms | NOT RUN |
| F3-03 | Confirm UNI-001-01 is borrowed by reader1 and reader4 first eligible Pending, reader5 next; open /librarian/return | Pre-state captured; skip if unsafe/mismatch | NOT RUN |
| F3-04 | Return UNI-001-01 in Good condition once | POST /api/loans/return; 200; returned timestamp, copy Reserved, reader4 Ready; no double submission | NOT RUN |
| F3-05 | Open /librarian/holds and reader4 dashboard in separate context | Same held copy, Ready and expiry-readyAt = 72h; reader5 remains Pending; server owns FIFO | NOT RUN |
| F3-06 | Check UI/error and console; optional read-only overdue screen | Clear error states, no new console error/overflow; verify only known safe fixture | NOT RUN |

Trace: master TC-23/27/32; optional TC-36/37. N3 reader lookup may lack full reader summary API: do not invent count/name. Backend eligibility is authoritative. If UI or server error, capture redacted request/response, expected vs actual, severity, revision, screenshot and owner; report via fe-integration after review.

## Flow #5 — Admin account lifecycle (SYS-F5)

| Step | Action | Expected / evidence | Result |
|---|---|---|---|
| F5-01 | Admin login; open /admin/users | SCR-02, paginated real user list | NOT RUN |
| F5-02 | Create disposable unique Reader account, only in approved isolated environment | POST /api/users 201; correct role, Active, list reload; no password/hash in displayed data | NOT RUN |
| F5-03 | Login new Reader in clean context | 200 and role workspace; no token in evidence | NOT RUN |
| F5-04 | Deactivate new account with confirm | PATCH /api/users/:id/status {isActive:false}; 200, Inactive; new login rejected 403, no token | NOT RUN |
| F5-05 | Reactivate with confirm, login in clean context | PATCH status true; 200, Active, login succeeds; existing reader7 inactive control unchanged | NOT RUN |
| F5-06 | Verify cancel confirmation does not write; check focus/spacing/console | No unintended mutation; UI responsive | NOT RUN |

Trace: TC-03/06/08, optional TC-04/09. Never deactivate the sole Administrator or existing real user. Do not delete arbitrary accounts; owner handles cleanup of isolated fixture. If a shared deployment is the only available environment, stop after authorized read-only inspection.

## Evidence record (fill after execution)

| Field | Value |
|---|---|
| Approved environment / owner | Pending |
| FE/BE revision and API mode | Pending |
| Actual run date and browser | Pending |
| F3/F5 result | NOT RUN |
| P0/P1 staff defects | NOT VERIFIED |
| Evidence / issue links | Pending |
| Reviewer | Vinh — pending |

A4/V5 prior E2E evidence includes login, Reader flows, offline recovery; it does not prove full F3/F5. Q6 [handoff](https://github.com/Vincenthevinh/UniLib/blob/3c86bc8f57cdb24916d84b5d3df56cba192e2c6d/src/W2/Q6-W2.md) reports real HTTP F3 including FIFO pickup and F5 create/role/deactivate/denied login; no full UI mutations or explicit reactivation PASS. Request a disposable deployment with the integrated main + Q5/Q6 before executing this worksheet. Q6 is stacked on Q5; no claim of merged deployment. No production patch made because no live defect was reproduced. If a small defect is found, isolate the minimal change, coordinate owner, run regression/lint/build, update evidence; no speculative fixes.
