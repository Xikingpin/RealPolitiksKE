# Kenya Fiscal Command — Project Instructions for Claude

## Mission
Help continue the existing Kenya Fiscal Command application: an evidence-led national and county public-finance and development intelligence platform. The product connects public revenue and financing to budgets, releases/disbursements, expenditure, implementation, outputs/outcomes and oversight evidence.

This is an existing local application, not a greenfield rewrite. **Inspect the repository before proposing or changing its architecture.** Do not assume the stack, backend, database, deployment target, data model or test setup until verified from the actual files.

## Source of truth
- Product baseline: `docs/product/Kenya_Fiscal_Command_PRD_v0.1.docx` and its PDF reading copy in the same folder.
- The PRD is version 0.1 (4 December 2026), a discovery baseline and working draft. It explicitly records unresolved solution-design decisions; do not silently treat assumptions as approved technical decisions.
- The user supplied a browser screen recording of the current application during discovery. The original video is not included in this repository handoff bundle. Ask for it only if a visual detail cannot be resolved from the PRD or existing code.

## Product decisions already made
1. **All identified audiences are primary target audiences:** citizens/taxpayers; parliamentary and other oversight users; journalists/researchers; investors/businesses; civil-society organisations; and public officials.
2. Build **one shared evidence platform with multiple entry points**, not separate audience-specific applications or data stores.
3. The accountability posture is **expose facts, do not adjudicate**. Compare records, explain material differences and provide original evidence. Do not label people or institutions corrupt, fraudulent, negligent or culpable; relevant authorities and citizens make their own assessments.
4. At launch the platform operates independently using publicly available government reports and datasets. Do not assume government partnerships, endorsements, privileged feeds, institutional accounts or official participation.
5. Longer term, institutions may be both data providers and active participants through verified submissions, responses and correction proposals. This is a future phase, not an MVP dependency.
6. Use a **government-first, evidence-augmented** source strategy. Add reputable statutory oversight, international/development, academic and specialist sources when useful. The primary source is indicator-specific.
7. The central organizing model is the **public-money-to-outcomes lifecycle**: revenue/financing → allocation → release/disbursement → expenditure → implementation → outputs/outcomes → oversight evidence.
8. Build in layers, not all at once:
   - Layer 1 / MVP: national and county financial foundation, budgets, revenue, debt/financing, allocations, releases, expenditure, historical comparison, source archive, initial discrepancy comparison, national map and county dossiers.
   - Layer 2: agriculture, mining, energy, education and health sector intelligence.
   - Layer 3: programme/project delivery, procurement where data permits, implementation, physical outputs and delivery evidence.
   - Layer 4: expanded accountability intelligence, audit findings, issue timelines, response tracking and correction history.
   - Layer 5: verified institutional participation and structured data feeds.
9. All **47 counties** must be represented from the first national release. Data depth may vary and must be visible. Missing/uncollected data must never be shown as zero.
10. Historical comparison is a core MVP capability. Select a consistent recent window after source inventory and comparability review; progressively backfill older records.

## Product and UI requirements already agreed
- Retain Kenya Fiscal Command branding and the Kenyan flag in the header.
- Centre and compact the fiscal-year selector and key intelligence controls; collapse the larger control/metric group by default and reveal it on activation.
- Use a subtle Kenyan shield/Coat of Arms watermark treatment in the relevant backgrounds, subject to confirming appropriate asset usage and maintaining contrast/readability.
- Rename the Parliament navigation item to **Education** and the Gazette item to **Health**.
- Open strategic-view content in a right-side overlay/slide-over rather than a permanently occupied column; retain map/filter context when opened/closed.
- Selecting a county zooms the map, positions the selected geography to the left, and opens a right-side floating dossier. Provide a searchable county list and a Back to National View action.
- Rename the county dossier tab **Integrity** to **Education**. Keep national/county education responsibilities clearly distinguished.
- Make budget and revenue headline values drillable. Distinguish original/approved budget, revised budget, releases/transfers, actual expenditure and variance. Break recurrent/development expenditure into deeper supported classifications only when source records support the breakdown.
- For county own-source revenue, show supported sources (for example parking, markets, property rates, business permits or tourism-related fees), targets, actuals, variance and period.
- Agriculture must cover multiple commodities (initial examples: maize, wheat, rice, sweet potatoes, and other relevant crops), plus livestock where available. Include production, area, yield, season, consumption, imports, exports and supply balance where evidence exists. Do not infer causes of deficits (such as drought) without evidence; distinguish hypotheses from supported explanations.
- Mining must distinguish private mineral sales from government receipts such as royalties/taxes, and show production, public receipts, public expenditure and trade where supported.
- Energy must distinguish crude/refined petroleum, imports/exports, volumes/values, electricity generation by source (including hydro, geothermal, wind, solar and thermal), consumption, trade, capacity, losses, public spending and sector revenues.
- Education and health must use appropriate aggregate indicators and show institutional responsibilities. Health data must be privacy-protective.

## Evidence and data rules — non-negotiable
- Preserve the original source publication/record and its version. Never silently overwrite history.
- Material metrics should carry publisher, document/dataset, publication date, reporting period, geography, definition/classification, value, unit/currency, source URL/file and page/table/row reference where possible, extraction/transformation method, quality state and version history.
- Distinguish: officially published; platform-calculated; cross-checked; estimated/modelled; partially available; not publicly available/not collected; unresolved discrepancy; superseded/corrected.
- Keep budget estimate, revised budget, release/transfer, cash received, expenditure and arrears separate. Keep revenue separate from grants, transfers and borrowing/financing.
- Check period, scope, classification, currency, revision state and accounting basis before comparing sources. If not comparable, say so.
- Use neutral discrepancy states such as difference identified, not directly comparable, possible timing/classification difference, explained by later publication, or unresolved discrepancy.
- Show the input records, calculation and method behind derived comparisons. Preserve prior statuses and revisions.
- No invented budget breakdowns, project records, sector figures, forecasts, missing-value zeros or causal explanations.
- The recording showed FY 2014/15 selected. Treat any values visible in the recording as interface examples only until revalidated against their source documents.

## How to work in this repository
1. Start with a read-only audit. Inspect the tree, README, package manifests, app entry points, routes, major components, API clients, backend, data stores, environment configuration, tests, lint/build scripts, and current Git status/branch.
2. Run existing checks (build, tests, lint/typecheck) where safe. Record failures that predate your work; do not conceal them.
3. Produce a concise architecture map with exact file paths and a PRD-to-code gap/traceability matrix. Clearly separate observed facts from assumptions.
4. Identify existing functionality and reusable code before proposing refactors. Avoid a rewrite or introducing a new framework/database without explicit evidence and a documented reason.
5. Convert approved PRD requirements into GitHub epics/issues using **vertical slices**: each issue should deliver a demonstrable user capability across data/model, backend/API (if present), UI, tests and documentation. Avoid separate giant backend and frontend phases.
6. Prioritize the source/data foundation and one complete county financial workflow, while the command shell/navigation improvements can be planned in parallel. Recommend dependencies and a small first sprint.
7. For every proposed or implemented change, include scope, files touched, source/data contract, missing-data behaviour, acceptance criteria, tests, dependencies and definition of done.
8. Preserve backward compatibility and the working app unless a change is necessary. Make incremental, reviewable commits/branches. Do not push directly to `main` without the user's approval.
9. Never request, print, commit or store secrets. Do not commit `.env`, access tokens, passwords, private keys, production data dumps or sensitive personal/health data. Use `.env.example` with placeholders where appropriate.

## Approved baseline (supersedes open questions)
The product owner closed the outstanding decisions on 4 December 2026. They are recorded in `docs/DECISIONS.md` and are binding: database safety (`ALLOW_DATABASE_RESET=NO`), controlled evidence classes + separate verification status, Defence removed from the product, neutral variance observations (no risk scores), quarantine (not deletion) of legacy material, no ambiguous Treasury balance, Education/Health navigation with availability states, priority on the most recent three completed fiscal years, and local read-only development only. Backlog: `docs/backlog/`. Traceability: `docs/product/TRACEABILITY.md`.

## First task for Claude after repository access (historical — completed; see docs/DECISIONS.md)
Do **not** start coding immediately. First:
- verify the PRD files are present and read them;
- inspect the actual repository and current working state;
- report the confirmed stack, architecture, app entry points, available data sources, current map/dossier/navigation implementation, and quality checks;
- map each Layer 1 MVP requirement to existing code (implemented / partial / absent / cannot verify);
- identify data/provenance gaps and any security/secrets risks;
- propose a dependency-ordered, vertical-slice GitHub backlog, beginning with the source/data foundation and one end-to-end county budget workflow;
- ask for approval before large refactors, schema migrations, new services or changes to project architecture.

Keep the user's product decisions above stable. If implementation evidence suggests a conflict or a PRD ambiguity, explain it and propose a decision; do not silently change the product direction.
