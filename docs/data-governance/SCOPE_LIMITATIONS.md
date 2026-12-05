# Scope limitations: national totals and vote-level data (decision A3)

**Rule:** the platform must not describe any national total as "ex-Defence" (or "including Defence")
unless the original source document confirms that treatment. Where this cannot be confirmed, the
limitation is disclosed on screen and here. Nothing below has been "reconciled" or inferred.

## What the loaded material shows (evidence, not conclusions)

| # | Observation | Evidence |
|---|---|---|
| 1 | The loader deliberately omits some national vote lines. The FY2013/14 national budget record states the original budget estimate is NULL because the *complete original vote total cannot be shown without retaining excluded out-of-scope lines*. | `backend/seeds/run.js` (national_budget notes, FY2013/14) |
| 2 | FY2014/15 recurrent-by-vote extract is declared partial: *"Only the non-restricted in-scope rows are included; amounts are not intended to sum to the complete government-wide total."* | `COMBINED_DATA_MANIFEST.csv` → `national_recurrent_approved_estimates_by_vote.csv` loader_note |
| 3 | FY2013/14 original vote totals (65 rows) contain recurrent codes R101–R127 and R201–R215 **with R104 and R123 absent**, and development codes with **D104 and D123 absent**. The identity of vote 104 cannot be confirmed from the loaded files. | `FY2013_14_National_Original_Budget_Vote_Totals_STAGING.csv` (code-gap analysis) |
| 4 | FY2014/15 recurrent vote codes are non-contiguous (e.g. 1021 and 1041 are not present). | `national_recurrent_approved_estimates_by_vote.csv` |
| 5 | The loader refuses to load any row matching the restricted-text pattern (defence/military/national security/armed forces/national intelligence). The scan passes, so such text is absent from the loaded bundle. | `backend/seeds/run.js` `RESTRICTED` (retained, fail-closed) |
| 6 | The headline national totals (CoB Tables 3.8 / 3.11) are published figures that exclude the **county government** line. Whether those published totals are complete national-government totals is **not verifiable here**: the source PDFs are not in the repository. | `seeds/run.js` notes; no PDFs in repo |

## Consequences enforced in the product

1. National totals are described only as "CoB-reported national recurrent and development expenditure" with the source table. They are **never** labelled ex-Defence, nor "total government".
2. Vote-level extracts are labelled **partial extracts**; the UI must not sum votes and compare the sum to a published total.
3. The Defence module (UI tab, public API route, store fetches) is removed from the active product and quarantined in `legacy/` (decision A3). The restricted-text scan stays.

## Unresolved (needs the original PDFs)

- Identity of votes R104/D104 and R123/D123 in FY2013/14, and of the gaps in FY2014/15.
- Whether the CoB Table 3.8/3.11 totals include every vote.
- Whether vote lines were removed from other staged datasets (sector/subsector execution tables 3.11–3.20 contain 70 rows).

**Action for the product owner:** supply the source PDFs (or approve a source-retrieval task) so the above can be resolved from the documents rather than from the code.
