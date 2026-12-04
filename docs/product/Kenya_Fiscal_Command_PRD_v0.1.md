# Kenya Fiscal Command — Product Requirements Document (PRD) v0.1

> An evidence-led national and county public-finance and development intelligence platform.

**Date:** 4 December 2026  
**Status:** Draft for product and technical review  
**Basis:** User-provided application recording and product discovery decisions  
**Primary geography:** Kenya — national view and all 47 counties

> This Markdown file is a text-first companion to the formatted DOCX and PDF, for GitHub review and coding assistants. The DOCX remains the formatted baseline. If any extraction or formatting discrepancy is found, flag it for review rather than silently resolving it.

---

| DOCUMENT CONTROL | DETAIL |
| --- | --- |
| Version | 0.1 — Discovery baseline / working draft |
| Date | 4 December 2026 |
| Status | Draft for product and technical review |
| Basis | User-provided application recording and product discovery decisions |
| Primary geography | Kenya — national view and all 47 counties |
| Operating model at launch | Independent platform using publicly available records |

This draft closes the initial discovery conversation and translates the decisions reached into a buildable product baseline. It is not a claim that all datasets, integrations or detailed implementation choices have already been validated.

# Document map

- 1. Executive summary

- 2. Product vision, objectives and principles

- 3. Users and jobs to be done

- 4. Product scope and release strategy

- 5. Existing application review

- 6. Experience and interaction requirements

- 7. Functional requirements

- 8. Data, evidence and reconciliation governance

- 9. User stories and acceptance criteria

- 10. Non-functional requirements

- 11. Success measures

- 12. Risks, assumptions and open decisions

- 13. Vertical delivery and initial issue map

- Appendix A. Discovery decision register

- Appendix B. Suggested domain and data entities

# 1. Executive summary

Kenya Fiscal Command is an evidence-led public-finance and national development intelligence platform. It connects government revenue and financing to budgets, disbursements, expenditure, projects, services and measurable outcomes. Users can enter through national, county or sector views, then follow the underlying financial and documentary evidence across those views.

The product is intended to serve citizens and taxpayers, parliamentary and other oversight users, journalists and researchers, investors and businesses, civil-society organisations, and public officials. The initial release is not four separate products: it is one shared evidence system with multiple ways to explore the same records.

| Product promise<br>Move from headline figures to traceable evidence: show where public money comes from, how it is allocated and spent, what it funds, what it delivers, and what published records do or do not establish. |
| --- |

At launch, Kenya Fiscal Command will operate independently. Its team will collect, structure and compare publicly available government records and credible supplementary sources. Government institutions will not be assumed to participate, endorse the platform, supply privileged data or approve its interpretations. Institutional workspaces and formal response workflows are a later capability.

The first public release should prioritize a reliable financial foundation: national and county budgets, revenue, financing and debt, allocations, releases, expenditure, historical comparison, source traceability and county-level coverage across all 47 counties. Coverage can be uneven, but gaps must be clearly labelled; missing information must never be represented as zero.

# 2. Product vision, objectives and principles

## 2.1 Vision

Make Kenya’s public-finance and development information understandable, navigable, comparable and traceable so that different users can make informed decisions using the same underlying evidence.

## 2.2 Product objectives

- Connect the public-money lifecycle: revenue and financing → allocation → release/disbursement → expenditure → implementation → outputs and outcomes → oversight evidence.

- Expose material differences between published records without assigning legal or administrative culpability.

- Make headline values drillable into source-supported categories, programmes and line items where the underlying records permit.

- Provide a national view while making county coverage and data limitations transparent for all 47 counties.

- Enable historical comparison across financial years, preserving reporting periods, definitions and revisions.

- Provide sector intelligence that links agriculture, mining, energy, education and health indicators to relevant public spending and development activity.

- Create a credible foundation for later institutional participation without making launch dependent on government cooperation.

## 2.3 Product principles

| Principle | Product implication |
| --- | --- |
| Evidence before interpretation | Every material figure has provenance, period, unit and method. Analytical conclusions are separated from source facts. |
| Expose, do not adjudicate | The platform identifies and explains record differences; relevant authorities determine official findings and remedies. |
| No silent correction | Preserve source records and version history. Corrections add a new state; they do not erase the earlier publication. |
| No false precision | Do not fabricate a department, project or commodity breakdown when the source only supports an aggregate. |
| Missing is not zero | Represent unavailable, uncollected, not applicable, suppressed and true zero as distinct states. |
| Comparable definitions | Label fiscal year, calendar year, accounting basis, currency, unit and scope before comparison. |
| National coverage with transparent depth | Show all 47 counties in the national experience, with a visible coverage indicator for each. |
| One platform, multiple entry points | National, county, sector and oversight views use shared underlying data and definitions. |

# 3. Users and jobs to be done

All identified audiences are in scope as target audiences. The product should prioritize their shared evidence foundation first, then support different investigation workflows without fragmenting the data model.

| Audience | Primary job to be done | Example questions |
| --- | --- | --- |
| Citizen / taxpayer | Understand how public money is raised, allocated and used. | How much did my county receive? What did it spend? What services or projects were delivered? |
| Parliamentary / oversight user | Trace public money and compare published financial and oversight records. | Do allocation, release and expenditure records reconcile? What does an audit or oversight report say? |
| Journalist / researcher | Investigate, verify and explain public claims using accessible primary evidence. | Which records support this figure? What changed between reports or years? |
| Investor / business | Assess macroeconomic conditions, sector capacity, infrastructure and regional opportunities. | Where is relevant production, infrastructure, workforce or demand? What public investments are planned or delivered? |
| Civil society organisation | Monitor budget commitments, service delivery and geographic disparities. | Are allocations reaching the intended programme or population? |
| Public official | Understand published fiscal and development information and identify data questions. | Which figures need explanation, reconciliation or improved public reporting? |

# 4. Product scope and release strategy

## 4.1 Layered release plan

| Layer | Scope | Release intent |
| --- | --- | --- |
| Layer 1 — Financial foundation (MVP) | National and county finance; budgets; revenue; debt/financing; allocations; releases; expenditure; historical comparison; source archive; initial discrepancy comparison; national map and county dossiers. | Deliver a useful, evidence-backed national platform with baseline profiles for all 47 counties. |
| Layer 2 — Sector intelligence | Agriculture; mining; energy; education; health; sector-specific supply, capacity, spending and outcome indicators. | Connect economic and service indicators to financial decisions and county context. |
| Layer 3 — Delivery intelligence | Projects, procurement where data permits, implementation status, physical outputs, locations and delivery evidence. | Connect money spent to what was delivered. |
| Layer 4 — Accountability intelligence | Richer cross-institutional reconciliation, audit findings, issue timelines, response tracking and correction history. | Make investigations and follow-through easier without replacing oversight authorities. |
| Layer 5 — Institutional ecosystem | Verified institutional accounts, data submissions, official responses, correction proposals and structured data feeds. | Add institutional participation after the public evidence product is established. |

All 47 counties should be represented in Layer 1. A county may have a concise profile where source coverage is limited; it should not be excluded or assigned invented values. “National coverage first” means discoverability and a baseline record for every county, not a promise of equal data depth on day one.

## 4.2 MVP in scope

- National finance overview with fiscal-year selection and a compact set of clearly defined headline indicators.

- National budget, revenue, public debt/financing and expenditure views supported by collected source records.

- County map covering all 47 counties, with county selection, zoom and a right-side dossier.

- County financial profiles with available approved/revised budgets, transfers/releases, own-source revenue, expenditure and execution measures.

- Drill-down from available budget and revenue aggregates into programme, economic category and line-item detail.

- Historical comparison for a consistent, source-supported window, with older data backfilled progressively.

- Source register and document-level citations/links for material metrics.

- Initial cross-source comparisons that flag differences and explain whether records share the same period, scope and accounting basis.

- Data coverage and quality indicators at national, county, sector and metric levels.

## 4.3 Not required for initial public launch

- Government institutional accounts, privileged data access or formal institutional endorsement.

- Automated real-time integrations with government information systems.

- Comprehensive project-level procurement and contract monitoring where consistent public data is not yet available.

- Full sector coverage if underlying datasets are not sufficiently complete or comparable.

- Automated allegations, corruption labels, culpability scores or legal conclusions.

- Predictive claims presented as facts. Forecasts, where later introduced, must be separately labelled and methodologically documented.

# 5. Existing application review

The following observations come from the screen recording supplied for this discovery session. They describe what was visible in the interface, not an independent validation of the figures displayed by the application.

| Area observed | What the recording shows | Product implication |
| --- | --- | --- |
| Global header | Kenya Fiscal Command branding and flag; FY selector; GDP growth, inflation, population, debt/GDP and Treasury balance indicators. | Keep brand and flag. Reorganize the metrics into a compact, centred and collapsible intelligence area. |
| National map | County map dominates the central canvas; a county hover/selection card appears. | Preserve the map as a primary exploration surface; improve selection and dossier layout. |
| Left navigation | Strategic view navigation and a scrollable indicator list, including allocation, disbursed, execution rate, population, GDP per capita, poverty, health facilities, crop yield and county finance. | Reduce persistent visual clutter and use clearer, consistent sector navigation. |
| Right-side panels | National/sector information appears in a tall right-hand panel. | Convert selected strategic content into an overlay/slide-over panel that does not permanently compress the map. |
| Agriculture panel | Crops & Livestock view; Finger millet is selected. Production and cultivated-area values appear blank and counties growing displays 0/47. Text describes calendar-year observations mapped into a selected fiscal year. | Support multiple commodities; distinguish unavailable data from zero; make calendar-year/fiscal-year mapping explicit and investigate data coverage. |
| Project delivery | Programme & Project Delivery shows 0 tracked projects and indicates no project-level output records are loaded. | Treat project-level coverage as a visible data gap; do not imply there are no projects nationally. |
| County dossier | Nyandarua is selected. Tabs include Overview, Integrity, Economy, Health, Agriculture and Budget. | Replace Integrity with Education; retain Health and other relevant domains. |
| County budget | Budget tab shows approved county budget, transfers received, own-source revenue actual/target and quarterly revenue values, with Controller of Budget source context. | Build on this as a drillable budget and revenue explorer, retaining source and interpretation notes. |
| County map state | The map zooms into Nyandarua, while the dossier occupies a large right-side region. | Keep the selected county visible on the left and show the dossier as an overlay on the right with responsive behaviour. |

| Historical interface warning<br>The recording has FY 2014/15 selected. Figures visible in the recording should be treated as interface examples only until source documents and calculations are revalidated for the relevant reporting period. |
| --- |

# 6. Experience and interaction requirements

## 6.1 Global command header

- Retain the Kenya Fiscal Command identity and Kenyan flag in the upper header.

- Keep the fiscal-year selector and key macro-fiscal indicators, but centre the intelligence controls in the available header space.

- Collapse the larger indicator/control group by default to reduce the header footprint. The collapsed state should use a subtle Kenyan shield/coat-of-arms treatment as a background watermark, not as a competing foreground element.

- Tapping/clicking the intelligence control expands the selectors and indicators; tapping again collapses them. The expanded state must be keyboard accessible and work on touch devices.

- Keep headline metrics concise. Each metric must reveal its definition, unit, period, source and calculation basis on selection or an accessible detail affordance.

## 6.2 Strategic-view navigation and panels

- Use a subtle Kenyan Coat of Arms watermark in the strategic-view background, with contrast treatment so labels, maps and data remain readable.

- Rename the Parliament navigation/tab entry to Education.

- Rename the Gazette navigation/tab entry to Health.

- When a strategic view is selected, open its content in a right-side pop-up/slide-over panel rather than leaving a permanently occupied fixed column. The selected view should overlay the map/content area without forcing the underlying layout to reflow excessively.

- Provide clear close, back and selected-view states; preserve filters and map context when a panel is opened or closed.

- On narrow screens, use a responsive full-screen panel or bottom sheet rather than a narrow desktop drawer.

## 6.3 County map and dossier

- Selecting a county should zoom the map to that county and reposition the selected geography towards the left side of the available map canvas.

- Open the county dossier on the right as a floating panel. It must not make the county itself disappear behind the dossier.

- Provide a visible “Back to national view” action and a close action.

- Keep the selected county and selected dossier tab stable while the user switches between county sections.

- Rename the county dossier tab “Integrity” to “Education”.

- Provide responsive behaviour: desktop right-side dossier; tablet adaptive drawer; mobile full-screen or bottom-sheet dossier.

- County selection must be available through map interaction and an accessible searchable county list.

## 6.4 Suggested navigation model

| Entry point | Sections / capabilities |
| --- | --- |
| National command | Overview; Economy; National Budget; Finance Archive; Government; Education; Health; Agriculture; Mining; Energy; Programme & Project Delivery. |
| County dossier | Overview; Budget; Revenue; Economy; Education; Health; Agriculture; Projects/Delivery where available; Sources and data coverage. |
| Data and evidence | Source archive; metric definitions; document references; historical versions; discrepancy register. |

The final navigation labels and ordering should be confirmed during interaction design. This proposed structure preserves the user-requested renames and makes the new sector modules discoverable.

# 7. Functional requirements

## 7.1 National financial intelligence

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-001 | Display a national fiscal overview with selected fiscal year, key financial indicators and clear definitions/units. | MVP |
| FR-002 | Allow navigation between available fiscal years without mixing reporting periods. | MVP |
| FR-003 | Show national revenue by source/category, distinguishing tax, non-tax, grants, borrowing and other financing where source definitions support the distinction. | MVP |
| FR-004 | Show national expenditure by recurrent/development classification and available administrative, programme and economic classifications. | MVP |
| FR-005 | Show public debt and debt-service indicators with stock/flow and reporting-date distinctions. | MVP |
| FR-006 | Allow historical trend and year-on-year comparison using comparable definitions. | MVP |
| FR-007 | Expose source records and calculation methodology for headline metrics. | MVP |

## 7.2 County intelligence

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-010 | Represent all 47 counties on the national map and in a searchable county index. | MVP |
| FR-011 | Display county data-coverage status and reporting period, including explicit missing/partial states. | MVP |
| FR-012 | Selecting a county zooms and repositions it left, then opens a right-side dossier. | MVP |
| FR-013 | Show available county approved/revised budget, transfers/releases, own-source revenue, expenditure and execution measures. | MVP |
| FR-014 | Support county-to-county comparison using like-for-like indicators, units and reporting periods. | MVP |
| FR-015 | Provide historical trends for county finance measures where time-series data is available. | MVP |
| FR-016 | Present county Education and Health indicators in the dossier, with appropriate separation of national and county responsibilities. | Layer 2 |

## 7.3 Budget and expenditure explorer

A headline budget or expenditure amount should be a drill-down entry point, not a dead-end card. The platform should expose the deepest level of detail supported by the relevant source.

- Present total approved/original budget, revised budget, releases/disbursements, actual expenditure and variance as distinct measures.

- Break expenditure into recurrent and development components where the source provides them.

- For recurrent expenditure, expose available categories such as compensation of employees/salaries and benefits, operations and maintenance, and other recurrent items.

- For development expenditure, expose available programmes, projects, infrastructure categories and line items such as roads, health facilities and water projects.

- Allow further drill-down through administrative unit, vote, programme, subprogramme, economic classification and budget line where available.

- Show amount, unit/currency, approved or actual status, reporting period, source document, page/row reference and source quality for each item.

- If only an aggregate is published, display the aggregate and clearly state that a lower-level breakdown was not found. Do not distribute the total across invented categories.

## 7.4 Revenue explorer

- Allow users to open national and county revenue totals and inspect the available constituent sources.

- County own-source revenue examples should include categories when officially reported, such as parking, market fees, property rates, business permits, tourism-related fees and other charges.

- Show target/budget, actual collection, variance, reporting period and trend by revenue source where available.

- Distinguish revenue from financing, grants, transfers and borrowing. Do not aggregate them under a generic “revenue” label where the source classification does not support it.

- Expose quarterly or monthly performance when the source supplies that cadence.

## 7.5 Cross-source discrepancy intelligence

- Compare records from different institutions only after checking reporting period, scope, classification, currency, revision state and accounting basis.

- When differences remain, show each original value, the source, the relevant definitions, the calculated difference and the comparison method.

- Classify the result neutrally: “difference identified”, “not directly comparable”, “possible timing/classification difference”, “explained by later publication”, or “unresolved discrepancy”.

- Present possible explanations as hypotheses unless they are supported by an institution’s published explanation or other evidence.

- Provide links or references to original records and a history of how the platform’s reconciliation status changed.

- Do not label a person or institution corrupt, fraudulent, negligent or culpable. The platform presents facts and evidence; relevant authorities and citizens make their own assessments.

## 7.6 Sector intelligence (Layer 2)

| Sector | Required intelligence | Important safeguards |
| --- | --- | --- |
| Agriculture | Multi-crop and livestock coverage; production quantity; cultivated area; yield; geography; season/calendar year; consumption requirements; imports; exports; stocks where available; supply surplus/deficit and trend. Initial crop examples: maize, wheat, rice and sweet potatoes, plus other relevant commodities. | Map commodity data to the correct reference year and county. Identify source, unit and coverage. Explanations such as drought, pests or post-harvest loss must be evidence-backed or labelled as possible contributing factors. Imports do not alone prove a domestic deficit. |
| Mining | Mineral types and locations; production quantities/values; royalties, taxes and other public receipts; public sector allocations/expenditure; imports/exports where applicable; licences/projects and employment/investment indicators when public data permits. | Separate private-company mineral sales from government receipts. Distinguish production, exports, royalties and taxes. |
| Energy | Petroleum imports/exports by product and quantity/value; crude versus refined products; electricity generation by source including hydro, geothermal, wind, solar and thermal; consumption; trade; capacity; losses; public expenditure and relevant sector revenues. | Separate government spending, utility operating expenditure, tariffs/customer revenue and private investment. Identify physical units such as barrels, tonnes, litres, MW and GWh. |
| Education | Education expenditure and funding; enrolment, completion, staffing, facilities and infrastructure; early childhood, primary, secondary, TVET and higher education indicators where reliable data exists. | Attribute responsibilities correctly between national and county governments. Use privacy-safe aggregation. |
| Health | Facility distribution and level; beds/equipment; staffing; essential medicine availability; service utilization; selected population health outcomes; budget, releases and actual expenditure. | Use aggregate, privacy-protective public indicators. Separate inputs, service outputs and health outcomes. |

## 7.7 Programme and project delivery (Layer 3)

- Create a project/programme record only when a source record supports its identity and attributes.

- Where available, connect project to government level, ministry/department/county, programme, budget allocation, releases, expenditure, procurement/contract, location, timeline and implementing entity.

- Distinguish financial progress from physical completion. Amount spent is not proof of completion or quality.

- Show status definitions and source dates. “No project-level records loaded” must not be represented as “no projects exist”.

- Expose planned target, actual output, completion evidence and unresolved gaps where published evidence permits.

## 7.8 Institutional participation (Layer 5)

Not part of the initial launch dependency. In a future phase, verified institution accounts may provide source data, respond to discrepancy notices, upload explanations and supporting documents, and propose corrections. All actions must be authenticated, attributed, versioned and auditable. Kenya Fiscal Command retains control of its own publication and analysis process.

# 8. Data, evidence and reconciliation governance

## 8.1 Source strategy

Adopt a government-first, evidence-augmented approach. Government publications and official datasets form the primary foundation. Supplementary sources may include independent statutory oversight publications, reputable international organisations, development institutions, academic research and credible specialist datasets.

The best source is indicator-specific: the institution that publishes a budget, an audit, a crop estimate or electricity-generation statistic may differ. The system should identify the primary source for each metric rather than apply a single blanket ranking.

## 8.2 Required provenance metadata

| Field | Purpose |
| --- | --- |
| Source institution / publisher | Who published or supplied the underlying information. |
| Document or dataset title | Identifies the exact source record. |
| Publication date | When the source became public. |
| Reporting period | Fiscal year, calendar year, quarter, month or as-of date represented. |
| Geographic scope | National, county, sub-county, facility or other coverage. |
| Metric definition and classification | What the measure means and how it is grouped. |
| Value, unit and currency | Value without losing whether it is KES, people, tonnes, GWh, hectares, percentages, etc. |
| Source location | URL/document reference plus page, table, row or dataset field where possible. |
| Extraction and transformation | How the platform parsed, normalized, converted or calculated the displayed value. |
| Quality/verification state | Reported, extracted, cross-checked, estimated, modelled, incomplete, disputed or unresolved. |
| Version and correction history | Tracks source revisions and platform corrections without erasing history. |

## 8.3 Evidence status vocabulary

| Status | Meaning |
| --- | --- |
| Officially published | Appears in a publication or dataset attributed to the named institution. This does not mean the platform independently audited it. |
| Platform-calculated | Calculated by Kenya Fiscal Command from identified inputs using a disclosed method. |
| Cross-checked | Compared against one or more separate source records; the scope and result are recorded. |
| Estimated / modelled | Derived through an estimation or model. Method, assumptions and uncertainty must be visible. |
| Partially available | Some but not all required fields, periods or geographies are present. |
| Not publicly available / not collected | No relevant public record has been located or ingested. This must not be shown as zero. |
| Unresolved discrepancy | Comparable records differ and no sufficient documented explanation has been established. |
| Superseded / corrected | A later source or platform correction has replaced the displayed current value while the earlier version remains accessible. |

## 8.4 Core financial distinctions

- Budget estimate, revised budget, exchequer release/transfer, cash received, expenditure and arrears are separate concepts.

- County transfers received are not the same as county expenditure.

- Revenue is not the same as borrowing, grants or total financing.

- Recurrent and development classifications should follow the source’s accounting structure; do not infer them from descriptions alone.

- County expenditure as a share of released funds is not automatically the same as budget absorption.

- Fiscal-year and calendar-year datasets must be explicitly aligned. Preserve the source period and show any mapping used in the interface.

- Nominal and real values must not be mixed without disclosure of the price basis and deflator.

## 8.5 Reconciliation workflow

1. Ingest and preserve the original source record.

1. Normalize metadata, fiscal/calendar period, geography, units and classifications without discarding the source representation.

1. Check whether the records are directly comparable.

1. Calculate and display any difference using a reproducible method.

1. Classify the comparison outcome and record limitations or possible explanations.

1. Link the original documents and relevant pages or tables.

1. Update the status only when new evidence is ingested; retain the old status and complete history.

# 9. User stories and acceptance criteria

These stories express the initial product intent. They are candidates for refinement into individual vertical development issues after the PRD baseline is accepted.

## 9.1 Citizen / taxpayer stories

| ID | User story | Acceptance criteria |
| --- | --- | --- |
| US-C01 | As a citizen, I want to select my county and see its financial profile so that I can understand the public money reported for my area. | All 47 counties are searchable/selectable; the dossier displays reporting period, available measures, source links and coverage states; missing values are not rendered as zero. |
| US-C02 | As a taxpayer, I want to open a county budget total and see its available breakdown so that I can understand what the money was intended for. | Budget total shows original/revised/released/actual distinctions where available; recurrent/development details are displayed only when supported; each displayed category traces to a source. |
| US-C03 | As a citizen, I want to inspect own-source revenue by source so that I can see what contributes to county collections. | Available categories, targets, actuals, variance and reporting periods are shown; revenue is not combined with financing or transfers. |
| US-C04 | As a citizen, I want to compare county performance across years so that I can understand changes over time. | Only comparable periods/definitions are compared; changes and missing years are visible; historical source versions remain accessible. |

## 9.2 Oversight, journalism and research stories

| ID | User story | Acceptance criteria |
| --- | --- | --- |
| US-O01 | As an oversight user, I want to compare published figures from multiple institutions so that I can identify records that need explanation. | Each source value and period is shown; comparability checks precede discrepancy labels; formula and difference are visible; original documents are linked. |
| US-O02 | As a journalist, I want to open the original report supporting a figure so that I can independently verify and cite it. | Metric detail displays publisher, document title, publication date, reporting period and page/table reference or dataset link where available. |
| US-O03 | As a researcher, I want to understand data quality and coverage so that I do not treat an incomplete dataset as a complete national picture. | Coverage, missingness and evidence status are visible at county, sector, period and metric level. |
| US-O04 | As an oversight user, I want to see how a discrepancy status changed as new records were published so that I can follow the evidence history. | Status changes are timestamped and versioned; earlier records remain accessible; the platform does not erase original source material. |

## 9.3 Investor and business stories

| ID | User story | Acceptance criteria |
| --- | --- | --- |
| US-I01 | As an investor, I want to explore sector indicators by geography so that I can compare potential operating environments. | Sector values include geography, period, units, provenance and coverage; comparisons use compatible units and definitions. |
| US-I02 | As a business user, I want to connect infrastructure and public investment information with county and sector data so that I can investigate regional conditions. | Where project data exists, projects link to location, programme, financial data and physical delivery evidence; missing project data is labelled. |
| US-I03 | As an investor, I want to examine historical economic and fiscal trends so that I can understand context and volatility. | Historical trends distinguish reported data from modelled estimates and disclose period, methodology and revisions. |

## 9.4 Platform data-team stories

| ID | User story | Acceptance criteria |
| --- | --- | --- |
| US-D01 | As a platform data editor, I want to ingest a public report with structured source metadata so that extracted values remain traceable. | Source record retains original file/link, publisher, dates, scope, extraction method and version; invalid/incomplete metadata is flagged. |
| US-D02 | As a platform analyst, I want to publish a calculated metric with its formula and input lineage so that users can reproduce it. | Displayed metric links to its inputs, formula, units, transformations and data-quality state. |
| US-D03 | As a platform editor, I want to correct an extraction error without erasing the previous value so that the audit trail remains intact. | Correction creates a new version with reason, editor and timestamp; prior version is retrievable; affected views refresh consistently. |

# 10. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Accuracy and integrity | Use decimal-safe financial calculations; preserve source precision; define rounding; test reconciliations; prevent silent data overwrites. |
| Performance | Map, national summary and county dossier should remain responsive under normal broadband and mobile conditions. Exact service-level targets to be set during technical design. |
| Responsive design | Support desktop, tablet and mobile; no essential function depends on hover; drawers and map interactions have touch alternatives. |
| Accessibility | Keyboard-accessible selectors/panels; visible focus; semantic labels; sufficient contrast; chart alternatives or tabular values; understandable language. |
| Security | Protect editorial/data-management functions with role-based access and secure authentication. Public data browsing should not expose internal credentials or unpublished working material. |
| Privacy | Use aggregated public indicators. Do not expose personal or patient-level data. Follow applicable privacy and data-protection obligations. |
| Auditability | Record data ingestion, transformations, editorial changes, correction history and future institutional submissions. |
| Availability and recovery | Define backups, recovery objectives, uptime expectations and monitoring during technical planning. |
| Interoperability | Prefer documented APIs and reusable normalized data structures; preserve stable identifiers for counties, institutions, programmes and sources. |
| Explainability | Expose metric definitions, methodology, periods, sources and known limitations in the user interface. |

# 11. Success measures

Success should be measured by usefulness, evidence quality and the ability to answer real user questions—not by the number of charts or the volume of data displayed.

| Dimension | Candidate metric |
| --- | --- |
| National coverage | Number and percentage of counties with a published baseline profile; measured separately from depth of coverage. |
| Data completeness | Share of required MVP indicators with usable source-backed values by reporting period and geography. |
| Traceability | Share of displayed material metrics with a source, period, definition and unit. |
| Drill-down utility | Share of eligible budget/revenue headline values that have at least one supported detailed level. |
| Historical continuity | Number of comparable fiscal periods available for priority financial indicators. |
| Reconciliation quality | Number of comparisons classified as directly comparable, not comparable, explained or unresolved, with evidence links. |
| User task success | Whether representative users can answer defined questions about county budgets, revenue, debt and expenditure without assistance. |
| Performance and accessibility | Page interaction performance, mobile task completion and accessibility defect rates. |

# 12. Risks, assumptions and open decisions

## 12.1 Main risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Inconsistent and conflicting records | Preserve originals; standardize metadata; document definitions; compare like with like; show unresolved state. |
| Uneven county data coverage | Represent all counties but display coverage levels; avoid fake zeros and unsupported estimates. |
| False detail from aggregate budgets | Enforce source-supported drill-down; visibly state when only aggregate data exists. |
| Misinterpretation of discrepancies | Use neutral terminology, show comparability checks and avoid allegations or legal conclusions. |
| Historical datasets use different periods/definitions | Preserve original periods; publish mapping and transformation notes; suppress invalid comparisons. |
| Project records absent or fragmented | Show project-data coverage; do not equate missing project records with no projects. |
| Source revisions change previously displayed values | Version source records and platform calculations; retain change history. |
| Scope becomes too broad | Enforce layered releases and vertical slices; each layer must meet data-quality and usability gates. |

## 12.2 Working assumptions

- The first release is publicly accessible and primarily read-only for end users; editorial controls are internal. Authentication and account experiences require a later design decision.

- Initial data collection and validation are performed by the Kenya Fiscal Command team from publicly available records.

- Government institutions are not launch partners and do not have publication control over platform analysis.

- The platform can use reputable secondary sources when government data alone is insufficient, provided source identity and evidence status are disclosed.

- All 47 counties appear from the first national release, with variable evidence depth.

- A consistent recent historical window is prioritized; exact start year is selected after source inventory and comparability assessment.

## 12.3 Open decisions to resolve during solution design

| Open item | Resolution approach |
| --- | --- |
| Exact MVP historical window | Inventory source availability and select the longest recent period with consistent definitions for priority metrics; document older backfill separately. |
| Source refresh cadence | Set per source type and publication frequency; show last checked/updated date. |
| Exact national headline KPI set | Select metrics with clear definitions, source availability and user value; avoid overcrowding the header. |
| Detailed institutional/administrative classifications | Map to the classification used in the specific source and define the canonical crosswalk. |
| Project data scope | Determine which public registers and reports can support reliable project identity, financial linkage and physical status. |
| User accounts and public submissions | Keep outside MVP until moderation, identity verification and governance requirements are designed. |
| Technology and deployment architecture | Confirm existing application stack, API approach, data stores, hosting, access controls and operational ownership during technical design. |
| Official branding and Coat of Arms assets | Confirm permitted asset usage and create subtle, accessible visual treatment. |

# 13. Vertical delivery and initial issue map

Development should use vertical slices. Each issue should deliver a usable user capability through data, backend/API, frontend, tests and supporting documentation. Avoid completing a large backend layer and a large frontend layer separately before connecting them.

## 13.1 Suggested epics

| Epic | Outcome | Example vertical slices |
| --- | --- | --- |
| E00 — Command shell and navigation | Refined header, collapsible intelligence controls, strategic-view overlay and county dossier layout. | Compact header expansion; strategic panel opens/closes without losing map state; county select zooms and opens dossier. |
| E01 — Source and data foundation | Reusable source register, ingestion, normalization, provenance and versioning. | Ingest one source document; extract one metric; expose it with document/page reference and quality state. |
| E02 — National financial overview | National budget, revenue, debt/financing and expenditure views. | One national fiscal-year summary backed by source-linked metrics and historical comparison. |
| E03 — County coverage and dossiers | All 47 county profiles, map interactions, financial data and coverage flags. | One county profile end-to-end; repeatable ingestion pattern for remaining counties. |
| E04 — Budget and revenue explorer | Drillable expenditure and own-source revenue with supported detail. | Open one county budget total; expand recurrent/development; inspect a source-backed category/line item. |
| E05 — Historical comparison | Comparable fiscal-year series and source version history. | Compare one indicator across two fiscal years with definitions, units and missing-period states. |
| E06 — Reconciliation engine | Comparable-source checks and neutral discrepancy records. | Compare one pair of records; display difference, formula, source links and status. |
| E07 — Sector intelligence | Agriculture, mining, energy, education and health. | One commodity/county agriculture profile with production, period, source and data coverage. |
| E08 — Programme/project delivery | Link financials to projects and measurable outputs. | One sourced project record linked to location, programme, budget and documented delivery status. |
| E09 — Institutional participation | Future verified accounts, responses and correction workflow. | Institution submits response; publication retains attributed, versioned history. |

## 13.2 Example vertical slice — county budget transparency

| User story<br>As a county resident, I want to inspect the composition of my county’s development expenditure so that I can understand what public money was allocated to deliver. |
| --- |

- Data: identify one county/fiscal-year source and preserve the original document and relevant page/table references.

- Model: normalize the budget amount, fiscal year, county, department/programme, development classification, source and extraction status.

- API: expose the county budget summary and supported development breakdown with provenance and missing-data states.

- UI: make the budget total clickable in the county dossier; show available development categories and open a detail view.

- Validation: reconcile displayed category totals with source totals where definitions match; test rounding, empty values, mobile layout and source links.

- Done: a resident can open the county dossier, select Budget, drill into a supported development category and inspect the evidence without leaving the product.

## 13.3 Suggested issue template

| Field | Required content |
| --- | --- |
| Issue / story | User persona, need and outcome. |
| Scope | One complete user-visible vertical slice; state exclusions. |
| Data contract | Source(s), fields, units, periods, identifiers, quality states and lineage. |
| API / behaviour | Endpoint or interaction contract, errors and missing-data behaviour. |
| UI | Entry point, states, interactions, responsive behaviour and accessibility. |
| Acceptance criteria | Observable, testable outcomes including source traceability. |
| Tests | Unit, integration, data validation, end-to-end and regression tests as appropriate. |
| Dependencies | Required source records, design decisions, APIs or preceding slices. |
| Definition of done | Working end-to-end capability, reviewed evidence, tests passing and documentation updated. |

# Appendix A. Discovery decision register

| Decision | Agreed position |
| --- | --- |
| Audience | All identified audiences are primary target audiences: citizens/taxpayers, oversight users, journalists/researchers, investors/businesses, civil society and officials. |
| Product form | One shared evidence platform with multiple user entry points, not separate audience-specific databases. |
| Accountability posture | Actively compare and expose discrepancies. Present facts and data; do not make legal or administrative accountability judgements. |
| Government participation at launch | No institutional participation assumed. The platform team works from public reports and datasets. |
| Future institutional role | Both data provider and active participant, through verified accounts, responses and version-controlled corrections. |
| Source strategy | Government-first, supplemented by reputable external sources when needed. |
| Central product model | Money-to-outcomes lifecycle is the organizing principle for national, county and sector views. |
| Release strategy | Build in layers, beginning with the financial foundation. |
| Geographic strategy | All 47 counties appear in the first national release with transparent differences in data coverage. |
| Historical analysis | Core from the first release; prioritize a consistent recent window and backfill older records progressively. |
| Unresolved session details | Exact history window, refresh cadence, source inventory, technology/deployment specifics and detailed project scope are solution-design items, not reasons to prolong discovery. |

# Appendix B. Suggested domain and data entities

The following is a conceptual starting point for data modelling, not a final physical schema.

| Entity | Purpose / key relationships |
| --- | --- |
| SourceInstitution | Publisher or data owner; relates to source documents, datasets and future institutional accounts. |
| SourceDocument / Dataset | Original report or dataset, publication date, reporting period, URL/file, pages/tables, version and licence/usage notes. |
| MetricDefinition | Canonical meaning, unit, calculation, classification, domain and comparability rules. |
| Observation | Value for a metric, geography and period, with source lineage, evidence status and quality metadata. |
| Geography | National/county and later sub-county or facility geography; stable county identifiers and boundary versions. |
| FiscalPeriod | Fiscal year, quarter, month and calendar-year period; explicit relationships/mappings where required. |
| BudgetAllocation | Approved/revised allocation, entity, vote/programme, recurrent/development classification and source. |
| Release / Transfer | Funds released or transferred, date, recipient, level of government and source. |
| Expenditure | Actual spending amount, period, entity, programme, classification and source. |
| RevenueReceipt | Revenue source/category, target, actual, collection period, geography and source. |
| Financing / Debt | Borrowing, grants and other financing; debt stock, issuance, service flows and as-of dates. |
| Programme / Project | Programme or project identity, owner, location, timeline, target, financial linkage and delivery evidence. |
| SectorObservation | Agriculture, mining, energy, education or health indicator connected to geography, period and source. |
| ReconciliationCase | Compared observations, comparability checks, formula, difference, status, evidence and version history. |
| ChangeEvent | Ingestion, extraction, correction, source revision, status change and future institutional response audit trail. |

# Closing note

Discovery is closed for this baseline. The strategic decisions are recorded above; unresolved details are explicitly parked for solution design. The next step is to validate this PRD baseline against the available source inventory and current application code, then convert the approved MVP requirements into a traceable vertical issue backlog. The implementation should begin with the source/data foundation and the first end-to-end county financial slice, while the interface shell is refined in parallel.
