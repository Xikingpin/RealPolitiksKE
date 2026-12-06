# Inventory of newer official data (decision A8)

**Compiled:** 5 December 2026, from web search results only. **Nothing here has been downloaded, extracted or loaded**, and
no value from these reports is used anywhere in the product. The PDFs are 30–500 MB and were not reachable from the authoring
sandbox, so table-level comparability is **unverified**. This document is the work list for that verification.

## Candidate window: the three most recent *completed* fiscal years

As of 5 December 2026 the completed fiscal years are FY2023/24, FY2024/25 and FY2025/26 (ended 30 June 2026).

| FY | County Governments BIRR (annual, Controller of Budget) | Evidence found | National Government BIRR |
|---|---|---|---|
| 2023/24 | "County Governments Budget Implementation Review Report FY 2023/24", Aug 2024 | Copy on Mzalendo public-finance library (29.6 MB); county sections on county sites; headline: local revenue KES 58.95 bn = 72.8% of target KES 80.94 bn | Not searched |
| 2024/25 | Annual report, Aug 2025 | Parliament library record (accessioned 2025-10-02, 170.8 MB); Mzalendo copy (45.1 MB); CoB statement of 47 counties; headline: local revenue KES 67.30 bn = 77% of KES 87.67 bn target; pending bills KES 176.80 bn at 30 Jun 2025 (press) | Tabled Sept 2025 (Parliament library) |
| 2025/26 | Annual report, Aug 2026 | Parliament library record (issued 2026-09-30, 275.9 MB "Part 1"); press cites: development expenditure KES 126.69 bn = 54% of KES 233.69 bn budget (note: one outlet quotes the same KES 126.69 bn as 25.51% of total expenditure — a different base) | First-nine-months report (May 2026) found; annual not confirmed |

Also found: CoB Annual Report FY2024/25 (Article 254(1)), quarterly/half-year/nine-month county reports for each year, County Budget Watch/"Devolution Budget Watch" (Parliament, Dec 2025), and county-published BIRRs (Bomet, Kirinyaga, Migori) for some counties.

## Assessment against "sufficient comparable source coverage"

| Criterion | Status |
|---|---|
| Single authoritative publisher, same instrument each year (CoB annual CGBIRR) | **Plausible, verified for existence only** |
| All 47 counties covered each year | Stated by the reports' own summaries; **not verified table-by-table** |
| Per-county economic classification (personnel / O&M / development) | Present in the *first-half* FY2023/24 report's county table; **not confirmed for the annual reports** |
| Consistent table structure and definitions across the 3 years | **UNVERIFIED** (the FY2013/14 vs FY2014/15 pair already showed different absorption definitions) |
| Machine-readable source (not scanned images) | Unknown; text appears extractable from snippets, but the files are very large |
| Reuse terms | **Not checked** |
| OAG county audit reports (opinions) | **Not inventoried.** OAG opinions must come only from OAG documents (project rule). |

**Conclusion:** FY2023/24, FY2024/25 and FY2025/26 are the intended window and appear to be published by the same body. The
decision to commit to them as "sufficient comparable coverage" requires the verification tasks below. Until then the product
keeps its FY2013/14–FY2014/15 records, labelled historical and not current.

## Verification tasks (proposed backlog; none started)
1. Obtain the three annual county reports (official CoB site first; Parliament library as secondary) and record SHA-256 + retrieval date in the source register.
2. For each year, locate the per-county tables for: approved budget, recurrent/development expenditure, personnel/O&M/development, own-source revenue vs target, pending bills. Record page references.
3. Compare definitions and units year to year (e.g. which budget base the absorption rate uses; gross vs net of appropriations-in-aid; supplementary budget handling). Write a comparability memo before any series is shown.
4. Extract into **staging** datasets with page references; keep `PENDING_REVIEW`; never promote without independent review.
5. Confirm reuse terms with the publisher.
6. Separately inventory OAG county audit reports and National Treasury budget documents for the same years.
