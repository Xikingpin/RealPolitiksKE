# PRD traceability matrix

Status vocabulary: COMPLETE · PARTIAL · BROKEN · NOT IMPLEMENTED · NEEDS VERIFICATION. Updated 5 Dec 2026 after M0–M4.
Verified by: backend `npm test` (78 tests), frontend `npm test` (87 tests), `validate:data` (141 datasets), `vite build`. **No database or browser was available**, so runtime/visual behaviour is NEEDS VERIFICATION where stated.

| PRD item | Requirement | Status | Evidence | Gap |
|---|---|---|---|---|
| FR-001 | National fiscal overview, selected FY, indicators with definitions/units | PARTIAL | `AppHeader.vue`, `HeaderMetric.vue`, `DerivedMetricCard.vue`, `/api/budget/:year` (`derived`, `evidence`); `tests/appHeader.test.js`, `tests/components.test.js` | Definitions are generic; macro records carry no evidence class (unassigned); not every tile has a popover. |
| FR-002 | Navigate FYs without mixing periods | PARTIAL | `FiscalYearSelector.vue`; FY start/end shown (`formatFiscalPeriod`); calendar→fiscal mapping disclosed in `MapHud.vue` | Only 2 FYs loaded (historical); recent-window data not yet extracted. |
| FR-003 | Revenue by source/category (tax, non-tax, grants, borrowing…) | NOT IMPLEMENTED | `national_budget.revenue_*` aggregates only | Category data staged in archive (not curated). |
| FR-004 | Expenditure recurrent/development + admin/programme/economic classes | PARTIAL | `national_budget`; county level via `countyBudget.js` | National classifications not curated; county programme classification not in sources. |
| FR-005 | Debt and debt service with stock/flow/reporting-date distinctions | PARTIAL | `national_budget.public_debt/debt_service`; Debt/GDP basis shown (`debtToGdpBasis`) | Stock/flow/date distinctions live in notes text only. |
| FR-006 | Historical trend/YoY with comparable definitions | PARTIAL | `/api/budget/:year` `derived.*.comparability` warns FY bases differ | No comparability gate in trend views; 2 FYs only. |
| FR-007 | Expose source records and calculation methodology for headline metrics | PARTIAL | Metric popovers (source, period, notes, basis/formula); `derived` metadata | National budget tiles beyond the source caption lack per-tile drill; macro evidence unassigned. |
| FR-010 | 47 counties on map + searchable index | NEEDS VERIFICATION | `COUNTY_ROWS` (47, tested); `CountyMap.vue`, `CommandPalette.vue`; `load:geojson` documented | Rendering not visually verified; boundaries require `npm run load:geojson` after any seed. |
| FR-011 | County coverage status, explicit missing/partial states | PARTIAL | Drill-down missing/`not_loaded` states; map 'grey = no data' legend; availability banners | No county-level coverage model or per-county coverage indicator on the map/index. |
| FR-012 | Select county → zoom & reposition left → right dossier | NEEDS VERIFICATION | `utils/layout.js` (`countyMapPadding`, unit-tested), `CountyMap.vue`, `.command-dock--floating` | Implemented; padding maths tested, but not visually confirmed in a browser. |
| FR-013 | County budget, transfers, OSR, expenditure, execution | PARTIAL | `/api/county-budget/:code/:fy`, `CountyBudgetDrilldown.vue`; real-data tests for all 47 counties | FY13/14 has no transfers/OSR in loaded tables; FY14/15 sparse; all values PENDING_REVIEW. |
| FR-014 | County-to-county comparison | NOT IMPLEMENTED | — | Needs comparable measures across counties/years first. |
| FR-015 | County historical trends | NOT IMPLEMENTED | — | Measures differ between FY13/14 and FY14/15; recent years not extracted. |
| FR-016 (L2) | County Education/Health indicators | NOT IMPLEMENTED | `DataAvailability.vue`, `DossierSector.vue` (availability only) | Layer 2; no data loaded; nothing estimated. |
| §7.3 | Budget explorer drill-down to source-backed line | PARTIAL | `CountyBudgetDrilldown.vue`/`BudgetNode.vue`: budget → recurrent/development → economic classification (T1) → O&M (T3) → evidence | Ends at published classification lines; no project/department level exists in the sources. |
| §7.4 | Revenue explorer | PARTIAL | FY14/15 OSR total + quarters in drill-down | No per-source revenue categories in loaded data. |
| §7.5 | Cross-source discrepancy intelligence | PARTIAL | `checks[]` (Table 1 vs Table 4, descriptive, DERIVED); `VarianceObservations.vue` (neutral) | No comparability/reconciliation engine or case workflow (E06). |
| §8.2 | Provenance metadata | PARTIAL | Per-node document/pages/table/dataset/row; source register hash | No normalised SourceDocument table/FKs; no versioning. |
| §8.3 | Evidence status vocabulary | PARTIAL | `domain/evidence.js`, `EvidenceBadge.vue`, API `evidence`; 29 classifier tests | Class unassigned for most records (owner decision); persisted columns await approval (027). |
| NFR Accuracy | Decimal-safe, no silent overwrites | PARTIAL | `domain/decimal.js` (string arithmetic, tested against BigInt) | Seed loader still uses floats and `ON CONFLICT DO UPDATE`; no version history. |
| NFR Responsive | Desktop/tablet/mobile; touch alternatives | NEEDS VERIFICATION | Bottom-sheet CSS ≤900px; header collapse default on phones | No browser/device testing performed. |
| NFR Accessibility | Keyboard, focus, semantics, contrast, chart alternatives | PARTIAL | New components use buttons, `aria-expanded`, regions, reduced-motion | Map not keyboard-operable; contrast/chart alternatives not audited. |
| NFR Security/RBAC | Role-based access for editorial functions | NOT IMPLEMENTED (by decision A9) | API has no write endpoints; CORS default localhost | Design required before any editor/production use. |
| NFR Auditability | Ingestion/transform/correction history | NOT IMPLEMENTED | Archive row hashes only | `row_sha256` still unpopulated; no ChangeEvent. |
| NFR Explainability | Definitions, methods, periods, sources, limits in UI | PARTIAL | Popovers, derived formulas, banners, scope doc | Coverage not complete across all views. |

## Approved decisions (A1–A9)

| Decision | Status | Evidence |
|---|---|---|
| A1 database safety | Done (owner action pending: set `ALLOW_DATABASE_RESET=NO` in your real `backend/.env`) | `dbSafety.js`, `db:backup`, `db:inspect`, 9 tests |
| A2 evidence classes + verification | Done at read time; persistence blocked on approval | `evidence.js`, `EVIDENCE_CLASSIFICATION.md`, `pending_migrations_requires_approval/027` |
| A3 Defence | Done (interpretation to confirm) | routes/UI/fetches removed, `legacy/`, `SCOPE_LIMITATIONS.md`, API contract tests return 404 |
| A4 neutral variance | Done | `variance.js`, `VarianceObservations.vue`, guardrail tests |
| A5 quarantine | Done | `legacy/README.md` |
| A6 Treasury balance | Done | headline removed; DERIVED card; FY start/end shown |
| A7 Education/Health | Done (availability states only) | `DataAvailability.vue`, tests |
| A8 recent-year priority | Inventory done; extraction not started | `RECENT_DATA_INVENTORY.md` |
| A9 local read-only | Honoured | no write routes (contract test), no deployment |
