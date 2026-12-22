# Weekly status reports

## PA1 — 15–21 October 2026

- Course-template report: [Filled Week 03 Word report](W03-status.docx), based on the user-supplied root `W03-status.docx`. Its six tables cover report information, task status, next-week plans, risks, meeting minutes and metrics. Daily Google Meet discussions at 21:00 ICT for approximately one hour are included.
- Source: [PA1 weekly report](PA1-Weekly-Report-2026-10-21.tex)
- PDF: [Compiled report](PA1-Weekly-Report-2026-10-21.pdf)
- Evidence cutoff: `main` at `0a1ed17` (21 October 2026).
- Course-week label: Week 3 from PA0 and the PA1 task plan; the revised schedule uses Week 1 for PA1. The report uses explicit dates to distinguish these conventions.
- The Word report follows the course template supplied after the initial LaTeX report. The initial LaTeX/PDF remains available as a supplementary report. Team review is pending; unverified percentages and individual daily attendance have not been invented.

Compile the UTF-8 source using **XeLaTeX**, twice, or **Tectonic**:

```sh
xelatex -interaction=nonstopmode -halt-on-error PA1-Weekly-Report-2026-10-21.tex
xelatex -interaction=nonstopmode -halt-on-error PA1-Weekly-Report-2026-10-21.tex
# Alternative
tectonic PA1-Weekly-Report-2026-10-21.tex
```

For Overleaf, upload the `.tex` file, choose XeLaTeX and set it as the main document. Fonts fall back to TeX Gyre when Windows fonts are unavailable. No external images or bibliography files are needed.

## QD2 - Course-week status report backlog

Reconstructed on 2026-12-22 against main a7e0621, GitHub PR records and
the PA1 baseline / supplied W2 schedule. The existing W03 report is
unchanged. Use the course-week convention anchored by W03 (15-21 October),
not the revised PA1 week label or W1/W2/W3 sprint labels.

| Course week | Reporting period (ICT) | Report |
| --- | --- | --- |
| W02 | 08-14 Oct | [W02-status.docx](W02-status.docx) |
| W03 | 15-21 Oct | [W03-status.docx](W03-status.docx) (original) |
| W04 | 22-28 Oct | [W04-status.docx](W04-status.docx) |
| W05 | 29 Oct-04 Nov | [W05-status.docx](W05-status.docx) |
| W06 | 05-11 Nov | [W06-status.docx](W06-status.docx) |
| W07 | 12-18 Nov | [W07-status.docx](W07-status.docx) |
| W08 | 19-25 Nov | [W08-status.docx](W08-status.docx) |
| W09 | 26 Nov-02 Dec | [W09-status.docx](W09-status.docx) |
| W10 | 03-09 Dec | [W10-status.docx](W10-status.docx) |

Each new file contains six editable course-template tables. W03 is an
image-based Word file; the new documents follow its required six-table
structure rather than duplicating raster pages. W3 (14-21 Dec) is a
separate sprint report/slide task, QD4.

### Evidence and interpretation

- [Evidence snapshot](evidence-QD2.json) records week bounds, commit
  counts, first-parent commits, merged PR numbers/titles/target branches,
  and PR opened/merged totals. PR IDs can be followed at
  https://github.com/Vincenthevinh/UniLib/pulls.
- Commits are counted from the current main ancestry using committer
  timestamps converted to ICT (UTC+7), including merge commits. These are
  retrospective counts, not historical branch snapshots.
- PR metrics use GitHub createdAt and mergedAt across all target branches.
  A child PR merging into another branch does not establish main inclusion.
- Dates and named owners follow the PA1 baseline and W2 task plan where
  known. Task rows group related deliveries; 100% indicates delivery of
  the named artifact only, not full definition-of-done acceptance.
- Attendance, actual meeting dates/statements, review counts, historical
  open defects, hours and full task completion are N/V when not evidenced.
  Overall status and risks are retrospective assessments, not historical
  team votes. W02 uses the PA0 contract signature dates (record preserved
  later) since Git history starts 18 October.
- Sources: [PA0 team contract](../../../pa/PA0-ProjectIdea-TeamContract.md),
  [PA1 plan](../../../pa/PA1/PA1-ProjectProposal-Plan.md),
  [W1 handoffs](../../reports/W1/), [W2 handoffs](../../reports/W2/).
- All eight new DOCX files were checked for six native tables and rendered
  as two pages each; W03 was verified unchanged byte for byte.
