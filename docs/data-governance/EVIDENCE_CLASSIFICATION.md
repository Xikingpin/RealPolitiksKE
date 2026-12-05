# Evidence classification and migration mapping (decision A2)

Two **independent** axes. Original `source_status` strings are preserved verbatim in the database and echoed in every API response.

| Axis | Allowed values |
|---|---|
| Evidence class | `OFFICIAL`, `DERIVED`, `OFFICIAL_ESTIMATE`, `MODELLED`, `DEMO` |
| Verification status | `PENDING_REVIEW`, `SOURCE_CHECKED`, `CROSS_CHECKED`, `DISPUTED`, `SUPERSEDED` |

Implementation: `backend/src/domain/evidence.js` (single source of truth; table-driven tests in `backend/tests/evidence.test.js`).
Classification is **computed at read time** by the explicit rules below. Persisting it needs `pending_migrations_requires_approval/027_…`.

## Rules (only these; anything else is UNMAPPED = null, never guessed)

| Rule | Matches (per `;`-separated segment, exact, case-insensitive) | Result |
|---|---|---|
| E1–E5 | `official_published`, `official_published_provisional`, `official_source_transcription`, `official_source_unreviewed_extraction`, `official_source_unreviewed_transcription` | OFFICIAL |
| E6 | `official_projection` | OFFICIAL_ESTIMATE |
| E7 | segment containing the word `derived` | DERIVED |
| E8 / E9 | `modelled` / `demo` | MODELLED / DEMO |
| V1–V4 | explicit `superseded` / `disputed` / `cross_checked` / `source_checked` | SUPERSEDED / DISPUTED / CROSS_CHECKED / SOURCE_CHECKED |
| V5 | contains `unreviewed`, `requires…`, `pending`, `staging`, `staged`, `await…`, `needs visual review`, `manual review required`, `not visually verified`, or equals `REVIEW` | PENDING_REVIEW |

Platform calculations are always `DERIVED` and carry formula + inputs (`derivedEvidence()`; `derived` block of `/api/budget/:year`).

## What the observed data maps to

| Observed `source_status` / `review_status` (≈ rows) | Evidence class | Verification |
|---|---|---|
| `OFFICIAL_SOURCE_TRANSCRIPTION; …` (national_budget) | OFFICIAL | *unmapped* (text does not state review state) |
| `official_source_unreviewed_extraction` (14,959) / `…_transcription` (408) | OFFICIAL | PENDING_REVIEW |
| `OFFICIAL_PUBLISHED` (351) / `OFFICIAL_PUBLISHED_PROVISIONAL` (85) | OFFICIAL | *unmapped* |
| `OFFICIAL_PROJECTION` (110, population) | OFFICIAL_ESTIMATE | *unmapped* |
| `STAGED_TRANSCRIPTION; …awaits independent review` (county snapshots FY13/14) | **UNMAPPED** | PENDING_REVIEW |
| `arithmetic_check_passed_still_requires_source_review` (25,826), `staging_requires_source_and_rollup_review` (9,158), `staging_needs_visual_review`, `manual_review_required`, `REVIEW`, `…STAGING_PENDING_VISUAL_VERIFICATION…` | UNMAPPED | PENDING_REVIEW |
| `published_historical_value` (238), `as_published` (180), `source_as_supplied` (141), `provisional` (141), `PASS` (282), `PASS_ROUNDED_PCT` (136), `DOWNLOADED_DATASET; SECONDARY_ATTRIBUTED_SOURCE` (94), `OVERSIGHT_REPORT_MONEY_MENTION_NOT_UNIQUE_TRANSACTION` (663), `rounding/definition check` | UNMAPPED | UNMAPPED |

Nothing in the loaded data states `SOURCE_CHECKED`, `CROSS_CHECKED`, `DISPUTED` or `SUPERSEDED`, so none is assigned. A passed QA/arithmetic check is **not** source verification.

## Open classification decisions for the product owner
1. County finance snapshot values (FY13/14, FY14/15) are transcribed from Controller of Budget reports but their status text does not say "official". Confirm they may be mapped to OFFICIAL (rule to be added) — until then they display as *classification not yet assigned*.
2. `published_historical_value` / `as_published` / `source_as_supplied` — which class applies depends on the original publisher per dataset.
3. `macro_data` records no status at all; classification requires a per-indicator decision.
