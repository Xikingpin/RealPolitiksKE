# Local backlog (M0–M4)

Status as of 5 Dec 2026. Each issue file contains: user story, technical scope, data requirements, acceptance criteria, tests, dependencies, definition of done.

Items marked *visual check pending* are implemented and unit-tested but **were not verified in a browser** (none was available).

## E-M0 — Safety baseline

Make the repository and database safe to work in.

| Issue | Title | Status |
|---|---|---|
| [M0-01](issues/M0-01.md) | Safe database workflow: reset guards, verified backups, read-only inspection | DONE |
| [M0-02](issues/M0-02.md) | Remove credential-printing path and tighten env hygiene | DONE |
| [M0-03](issues/M0-03.md) | Fix repository line-ending configuration | DONE |
| [M0-04](issues/M0-04.md) | Document the geographic (county boundary) loading process | DONE |
| [M0-05](issues/M0-05.md) | Identify and quarantine legacy materials | DONE |
| [M0-06](issues/M0-06.md) | Update contradictory documentation | DONE |

## E-M1 — Data integrity and truthful presentation

Nothing shown is false, ambiguous or judgemental.

| Issue | Title | Status |
|---|---|---|
| [M1-01](issues/M1-01.md) | Eliminate missing→zero coercion (frontend and backend) | DONE |
| [M1-02](issues/M1-02.md) | Explicit unavailable / missing / zero states | DONE |
| [M1-03](issues/M1-03.md) | Correct false LIVE and system-status indicators | DONE |
| [M1-04](issues/M1-04.md) | Replace riskScore/judgemental anomaly logic with neutral variance observations | DONE |
| [M1-05](issues/M1-05.md) | Metric definitions and source attribution | DONE |
| [M1-06](issues/M1-06.md) | Remove unnecessary public Defence exposure | DONE |
| [M1-07](issues/M1-07.md) | Default county-map layer uses verified available data | DONE (visual check pending) |
| [M1-08](issues/M1-08.md) | Treasury balance removal; DERIVED revenue-minus-expenditure with FY dates | DONE |
| [M1-09](issues/M1-09.md) | Persist NULL-able amounts (migration 026) | BLOCKED — needs approval |
| [M1-10](issues/M1-10.md) | Persist evidence class + verification columns (migration 027) | BLOCKED — needs approval |

## E-M2 — Testing and CI

Regressions are caught automatically, never against valuable data.

| Issue | Title | Status |
|---|---|---|
| [M2-01](issues/M2-01.md) | Unit tests for financial calculations and null handling | DONE |
| [M2-02](issues/M2-02.md) | API contract tests | DONE |
| [M2-03](issues/M2-03.md) | Data validation in GitHub Actions | DONE (workflow not yet run on GitHub) |
| [M2-04](issues/M2-04.md) | Repeatable frontend test + build pipeline | DONE |
| [M2-05](issues/M2-05.md) | Tests never touch a production or valuable dev database | DONE |
| [M2-06](issues/M2-06.md) | DB-backed integration tests on a disposable PostGIS database | NOT STARTED |

## E-M3 — County budget transparency (first vertical slice)

A resident can drill from a county's budget to source evidence.

| Issue | Title | Status |
|---|---|---|
| [M3-01](issues/M3-01.md) | County budget drill-down API | DONE |
| [M3-02](issues/M3-02.md) | County budget drill-down UI | DONE (browser check pending) |
| [M3-03](issues/M3-03.md) | Evidence panel and source links | DONE |
| [M3-04](issues/M3-04.md) | Inventory newer official data | DONE (inventory only) |
| [M3-05](issues/M3-05.md) | Extract recent-year county data to staging and compare definitions | NOT STARTED |
| [M3-06](issues/M3-06.md) | Independent review workflow before promoting staged data | NOT STARTED |

## E-M4 — Application experience

The PRD's shell: header, panels, map offset, Education/Health, responsive.

| Issue | Title | Status |
|---|---|---|
| [M4-01](issues/M4-01.md) | Compact, centred, collapsible national header | DONE (visual check pending) |
| [M4-02](issues/M4-02.md) | Kenyan coat-of-arms background treatment | DONE with PLACEHOLDER — blocked on approved asset |
| [M4-03](issues/M4-03.md) | Strategic-view slide-over and floating county dossier | DONE (visual check pending) |
| [M4-04](issues/M4-04.md) | County map zoom with left offset | DONE (visual check pending) |
| [M4-05](issues/M4-05.md) | Education and Health navigation with data-availability states | DONE |
| [M4-06](issues/M4-06.md) | Responsive and accessibility verification | NOT STARTED |

## Follow-on (not in M0–M4)

- E01: normalised source/observation/version tables and replacing `ON CONFLICT DO UPDATE` with versioned inserts.
- E02/E05: national revenue categories and a comparability gate for trends.
- E06: reconciliation engine with neutral status vocabulary.
- Source PDFs for resolving `SCOPE_LIMITATIONS.md`.
- Security/governance design before any editor role or deployment (A9).
