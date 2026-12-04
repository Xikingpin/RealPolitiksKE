# Approved decisions (product owner, 4 December 2026)

These close the questions raised in the onboarding assessment. They are the approved baseline for implementation.

| # | Decision | Implementation status |
|---|---|---|
| A1 | **Database.** Inspect read-only. Never reset/drop/overwrite without explicit authorisation. `ALLOW_DATABASE_RESET=NO`. Verify backups before DB modification. | Done (M0): `dbSafety.js`, `db:backup`, `db:inspect`, seed guard. |
| A2 | **Evidence classes** OFFICIAL / DERIVED / OFFICIAL_ESTIMATE / MODELLED / DEMO, with **separate verification status** PENDING_REVIEW / SOURCE_CHECKED / CROSS_CHECKED / DISPUTED / SUPERSEDED. Preserve existing `source_status`; documented migration mapping; never guess unmapped records. | Mapping + read-time classifier (M1/M3); persisted columns are a **pending migration** (needs approval). |
| A3 | **Defence scope.** Do not describe national totals as ex-Defence unless the source confirms. Investigate and disclose unresolved scope limitations. "In fact delete this." | **Interpretation (please confirm):** "this" = Defence as a product feature. Removed from the active UI, API and store fetches; code quarantined in `legacy/` (reversible, nothing destroyed). Scope findings in `docs/data-governance/SCOPE_LIMITATIONS.md`. The validator's fail-closed Defence text scan is retained. |
| A4 | Retire `riskScore` and judgemental language; replace with neutral, evidence-backed variance/comparability observations. | M1. |
| A5 | Quarantine obsolete datasets/docs; never permanently delete historical sources. | Done (M0): `legacy/`. |
| A6 | Remove the ambiguous Treasury balance headline. Any revenue-minus-expenditure figure must be DERIVED with formula, scope, period. Represent fiscal-year start/end dates explicitly. | M1. |
| A7 | Education and Health navigation; no unrelated legacy content; transparent data-availability states. Full sector intelligence is Layer 2. | M4. |
| A8 | Prioritise the most recent three completed fiscal years with sufficient comparable coverage. FY2013/14 and FY2014/15 remain historical records / technical validation cases, **not current statistics**. | Source inventory in M3 (`docs/data-governance/RECENT_DATA_INVENTORY.md`). |
| A9 | Local, read-only development. No institutional write access, public editor roles or production deployment until security/governance is designed. | Honoured: the API has no write endpoints. |
