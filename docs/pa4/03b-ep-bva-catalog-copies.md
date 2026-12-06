# 3.1 Equivalence Partitioning and Boundary Value Analysis - Catalog, Copies and Search

**Owner:** Tran Ha Anh Quan (24127228) | **Task:** Q2-W2 | **Scope:** F02-F04, BR-09/10, NFR-04

Basis: PA2 requirements, PA3 RTM and frozen W2 API contract (section 3.2). Data are synthetic. The conditions below are design inputs for the consolidated PA4 test list; they are not new official TC IDs.

## Equivalence partitions

| Input / condition | Valid partition | Invalid / alternate partition | Expected oracle |
| --- | --- | --- | --- |
| Create/update title (F02) | Unique nonblank ISBN, title, author, category, year | Missing/blank/oversize field, duplicate ISBN, invalid year | 201/200 and persisted data; 400 VALIDATION_ERROR or 409 ISBN_DUPLICATE |
| Title identifier | Existing active UUID | Malformed UUID, unknown or inactive UUID | 200, 400, 404 BOOK_NOT_FOUND |
| Deactivate title (BR-09) | No copies and no active reservations | At least one copy or active hold | 200 soft deletion vs 409 TITLE_IN_USE; public search excludes inactive |
| Create copy (F03) | Active title, unique barcode, valid shelf | Unknown/inactive title, duplicate barcode, invalid fields | 201 Available; 404, 409 BARCODE_DUPLICATE, 400 |
| Update status | Available/Damaged/Lost, noncirculating copy | Borrowed/Reserved requested directly; current Borrowed/Reserved | 200, 422 COPY_STATUS_INVALID, 409 COPY_IN_USE |
| Remove copy (BR-09) | Noncirculating, no loan/hold history | Borrowed/Reserved or historical reference | 204 vs 409 COPY_IN_USE/COPY_HAS_HISTORY |
| Search (F04) | Empty, matching title/author/category/ISBN; case and accent variants | No match; query repeated/oversize | 200 with results or empty items; 400 invalid input |
| Category/availability/sort | Existing category, true/false/all, title/year | Unknown category; unsupported option | 200 empty or filtered results; 400 invalid enum |
| RBAC (BR-10) | Public reads; Librarian writes | Missing token; Reader/Admin write | 200/201/204, 401, 403 |

## Boundary values

Use otherwise valid inputs and reset fixtures between mutating scenarios. Lengths are measured after trimming for required text.

| Field | Lower boundary examples | Upper boundary examples | Expected |
| --- | --- | --- | --- |
| ISBN | 0, 1, 2 chars | 31, 32, 33 | 0/33 reject; 1..32 accept if unique (contract does not require checksum validation) |
| Title/author | 0, 1, 2 | 299, 300, 301 | 1..300 accept |
| Category | 0, 1, 2 | 99, 100, 101 | 1..100 accept |
| Optional publisher | omitted/null, empty string, 1 | 159, 160, 161 | null or nonblank 1..160 accept |
| Publication year | 0, 1, 2 | 2099, 2100, 2101 | Integer 1..2100 accept |
| Barcode | 0, 1, 2 | 79, 80, 81 | 1..80 accept if unique |
| Shelf location | 0, 1, 2 | 99, 100, 101 | 1..100 accept |
| Search q | omitted, empty, 1 | 149, 150, 151 | 0..150 accept |
| Page | 0, 1, 2 | 999999, 1000000, 1000001 | 1..1000000 accept; beyond last result yields empty list |
| Page size | 0, 1, 2 | 99, 100, 101 | 1..100 accept; default 10 |
| Available copy count | 0, 1, 2 | all copies | available=true includes only count >=1 |
| Deletion dependency count | 0, 1, 2 | n/a | Any copy/active hold prevents title deletion; any copy circulation history prevents copy deletion |

## Execution and traceability

- F02: create, detail, update, duplicate ISBN, soft delete and BR-09.
- F03: create/list/update/delete physical copy, duplicate barcode, circulation-controlled states and historical FK protection.
- F04: literal substring matching, case/accent equivalence, category, availability, stable title/year ordering, pagination, zero result and input validation.
- NFR-04: use RBAC matrix; NFR-05: concurrent title deletion vs copy creation, verify committed rows. NFR-01 performance at 10,000 titles is separate and not inferred from demo tests.
- Test design evidence: tests/books.test.js, tests/rbac.test.js and Q2 cases in tests/db.integration.test.js; additional boundary cases remain planned for PA4 execution. Actual status is recorded in Q2-W2 handoff.
