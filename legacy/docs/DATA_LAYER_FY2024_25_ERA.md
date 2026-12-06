> **QUARANTINED / SUPERSEDED.** Describes the FY2024/25-era or mock-data build and contradicts the current project rules (see `CLAUDE.md`). Kept for provenance only. Do not follow its instructions.

# Data layer — FY2024/25 enrichment (added)

Five new domains extracted from real government PDFs and loaded into Postgres.
Migrations, seed data, and API routes are all included and were tested end-to-end
against a live PostgreSQL 16 + PostGIS instance before delivery.

## What's in each domain

| Domain | Migration(s) | Seed | Source | Coverage |
|---|---|---|---|---|
| Population & land area | `017_create_county_population.cjs` | `010_county_population.cjs` | 2024 Gross County Product report, Table 1 | 47/47 counties, 2019–2023 |
| County GDP (nominal + real) | `018_create_county_gdp.cjs` | `011_county_gdp.cjs` | 2024 Gross County Product report, Tables 5 & 7 | 47/47 counties, 2019–2023, both price bases |
| Health facilities | `019_create_county_health_facilities.cjs` | `012_county_health_facilities.cjs` | 2024 Statistical Abstract, Tables 16.1 & 16.2 | 47/47 counties, 2023 (totals + beds/cots reliable; category-by-level breakdown is indicative only — see note below) |
| Crop production (10 crops) | `020_create_county_agriculture.cjs` | `013_county_agriculture.cjs` | National Agriculture Production Report 2024, Annexes 1–10 | Maize 47/47; other 9 crops 17–42/47 counties depending on real-world crop adoption, 2019–2023 |
| Livestock (3 groups) | (same file) | (same seed) | same report, Annexes 17/20/23 | 46–47/47 counties, 2023 |
| County budget execution | `021_create_county_budget_performance.cjs` | `014_county_budget_performance.cjs` | CGBIRR Aug 2025 | 46/47 counties (Bungoma's summary table didn't extract cleanly — flagged, needs a manual pull) |
| County revenue arrears | (same file) | (same seed) | CGBIRR Aug 2025, Table 2.2 | 47/47 counties |
| National project completion | `022_create_national_project_performance.cjs` | `015_national_project_performance.cjs` | NGBIRR FY2024/25 | Every row in the 409-page document containing a "% Completion"-style indicator (26 rows, exhaustive for that indicator, not a sample) |

## Running it

```bash
npm run migrate        # applies 001-022 in order
npm run seed:all        # fiscal years, arms, counties, sample data, THEN all 6 new seed scripts
```

`seed:all` now also runs the new `seed:enrichment` step automatically. Every new seed
is idempotent (`ON CONFLICT ... DO UPDATE`) except `015_national_project_performance.cjs`,
which has no natural key in the source document — truncate `national_project_performance`
before re-running it if you need to reload.

## A pre-existing bug fixed along the way

The original `seeds/001-004` `.js` files used `require()` under a `"type": "module"`
`package.json`, so none of them could actually run (`node seeds/001_fiscal_years.js`
throws immediately). Renamed all four to `.cjs` and updated `package.json`'s `seed:*`
scripts to match — this was blocking the *entire* seeding pipeline, not just the new
domains, on a completely fresh install.

Also fixed: `011_insert_full_data.cjs` assumed `fiscal_years` was already populated by
`seeds/001_fiscal_years`, which — given migrations and seeds are separate commands —
isn't guaranteed on a fresh `npm run migrate`. It failed with a NULL `fiscal_year_id`
constraint violation every time. Migration 011 now seeds its own fiscal-year rows
first (idempotent `ON CONFLICT DO NOTHING`), so `npm run migrate` alone is now
sufficient to get a working schema.

## Known data-quality notes (read before treating this as gospel)

- **Health facility category breakdown** (`county_health_facilities.category_breakdown`):
  the source table (16.1) leaves a cell blank rather than printing 0 when a county has
  no facility of that type, which makes position-based column mapping unreliable for a
  handful of counties. `total_facilities` and `beds`/`cots` are solid; treat the
  category breakdown as indicative, not authoritative, until it's re-extracted with
  coordinate-based column detection.
- **CGBIRR absorption percentages**: 4 counties (Embu, Laikipia, Uasin Gishu, Kilifi)
  had a row-parsing edge case that produced implausible absorption percentages
  (billions of a percent) on a handful of rows — those specific cells were detected and
  nulled out rather than silently loaded as garbage. Spot-check those four counties in
  the source PDF if you need every field filled in.
- **Bungoma's CGBIRR budget summary** didn't extract at all (title line formatting
  differed from the other 46) — needs a manual pull from the PDF.
- **NGBIRR "% completion" achieved value for the National Commercial Forestry Strategy**
  is read as 50 from a source rendering of "5O" (letter O vs. zero) — worth confirming
  against the PDF directly.
- **Kisumu's poultry row** didn't extract (46/47 on that one dataset only).

None of these block loading — they're flagged in the data itself (nulled fields, code
comments) rather than silently wrong, which was the point of calling these "fast,
zero-ambiguity wins" — the ambiguity that exists is called out, not hidden.

## New API endpoints

All under `/api`, same response shape as the rest of the app (`{ success, data }`):

- `GET /county-economy/:code` — population + GDP (both bases) time series for one county
- `GET /county-economy?year=2023&basis=constant_2016` — one year, all 47 counties (map layer)
- `GET /county-health/:code` — health facilities + beds/cots for one county
- `GET /county-health?year=2023` — all 47 counties (map layer)
- `GET /county-agriculture/:code/crops?crop=maize` — one county, one or all crops, all years
- `GET /county-agriculture/crops/map?crop=maize&year=2023` — one crop, all 47 counties (map layer)
- `GET /county-agriculture/:code/livestock` — cattle/sheep/goats, donkeys/camels/hives, pigs/poultry
- `GET /county-budget-performance/:code?fiscal_year=2024/25` — budget-by-classification + arrears
- `GET /county-budget-performance/map?fiscal_year=2024/25` — execution rate, all 47 counties (map layer)
- `GET /national-projects?fiscal_year=2024/25&department=Water` — project completion tracking

Each `*/map`-style endpoint returns one row per county in county_code order, which is
exactly the shape `CountyMap.vue`'s layer switcher wants — wiring these in as new map
layers (Population, GDP per capita, Health facilities, Crop yield, Execution rate) is
the natural next step, not yet done in this pass.

## What's still open from the original 11-file batch

- CGBIRR's own-source-revenue detail (line-item level, not just the summary used here)
- CGBIRR's pending bills (money the county owes) and wage-bill % of revenue — not extracted
- The Economic Survey and Statistical Abstract chapters beyond health/education (roads,
  governance, ICT, tourism) — scoped in the earlier readiness report, not extracted here
- The rest of NGBIRR (only rows with an explicit "% Completion"-style indicator were
  pulled; there's more programme data in the document under other indicator types, plus
  Ministry-level execution rates)
- Cash crops (coffee/tea/sugar/sisal/cotton by county), livestock for 2021/2022, and
  milk/egg/hide production by county — agriculture report annexes 11-14 and 27
- Working population and ICT/internet ownership by county for years other than the
  single published year (2022 / n/a) — covered by filler, not real data, until a newer
  GCP edition is uploaded

---

# Second pass — socioeconomic depth (poverty, GVA by activity, working population, GDP per capita)

Added after a deeper re-read of the *same* Gross County Product PDF you already
approved — no new files needed. Four new datasets, all real, all cross-validated,
plus a genuine correction to how I'd described one of them earlier.

## A correction worth flagging

Two turns ago I described "GVA by sector" as if it were a single table breaking each
county's economy into agriculture/industry/services. That table (GCP report, Table 6)
actually turned out to be each **county's share of the *national* economy** (e.g.
"Nairobi = 27.5% of Kenya's GVA"), not a within-county sector split. The real
within-county sector breakdown lives in a *different* table I hadn't opened yet
(Annexes I–III: GCP by Economic Activity, 2021-2023) — extracted properly below.
Flagging this because it's exactly the kind of thing "don't hallucinate" is meant to
catch, and I'd rather tell you I was wrong earlier than let a mislabeled mockup stand.

## What was extracted (all real numbers, all 47 counties unless noted)

| Dataset | Years | Coverage | Validation |
|---|---|---|---|
| Poverty rate by county | 2015/16 (as 2016), 2019, 2020, 2021, 2022 | 47/47 | — |
| Working population (male/female/total) | 2022 only | 47/47 | — |
| GDP per capita by county | 2019–2023 | 47/47 | Read directly from the report's own per-capita annex — not computed by me, so no derivation error is possible |
| GVA by 19 economic activities | 2021, 2022, 2023 | 47/47 each year | Each year's activity columns were extracted from a different physical table layout than the county-name column (a PDF quirk), joined back together by matching row *position*, then the reconstructed "GCP total" column was checked against the independently-extracted Table 5 nominal GDP for the same county/year. **2023 and 2022: 47/47 exact matches. 2021: 44/47 exact, 3 counties off by 1-3 KSh-million out of six-figure values (~0.008%) — source-document rounding, not an extraction error.** |

## New tables (migration `023_create_county_poverty_workingpop_gva_percapita.cjs`)

`county_poverty`, `county_working_population`, `county_gva_by_activity` (tidy/long
format: one row per county+year+activity), `county_gdp_per_capita`. Also added
`is_estimated` to `county_population`, `county_gdp`, `county_health_facilities`,
`county_crop_production`, and `county_livestock` — see continuity system below.

Loaded via `seeds/016_county_socioeconomic.cjs`.

## The continuity/filler system (the part you specifically asked for)

`seeds/017_generate_continuity_filler.cjs` is a generic, config-driven engine — not
nine bespoke scripts — that fills every county-level dataset out to the app's full
timeline (2013–2027, matching the fiscal_years table) wherever real data doesn't
reach, using one of two clearly-labeled, defensible methods per dataset:

- **Interpolation** (linear, between two real anchor points) is used everywhere there's
  a real gap to bridge — e.g. poverty has real 2016 and 2019 values, so 2017/2018 get a
  straight line between them, not a guess.
- **Extrapolation beyond the known range** is either **trend** (compound growth rate
  computed from the real anchor points — used for population, GDP, GDP-per-capita,
  where a demographic/economic trend is a reasonable assumption) or **flat carry-forward/back**
  (used for poverty, working population, GVA composition, crops, livestock, health
  facilities — where projecting a trend confidently isn't defensible, so the nearest
  real value is repeated instead of invented).

Every filler row has **`is_estimated = TRUE`**. Real data rows are never touched by
this script. When new real data for a filler year arrives, the ordinary real-data seed
script for that table upserts it with `is_estimated = FALSE` on conflict — that's the
"replace filler with the real thing" behaviour you asked for, and I tested it directly
(inserted a simulated "2024 census update" for a county and confirmed it cleanly
overwrote the filler value while leaving the still-unfilled years alone).

**One honest limitation**: re-running the filler generator fills years that have *no*
row yet — it won't retroactively re-trend years that already got a filler value from a
now-outdated anchor point. If a lot of new real data lands and you want the whole
filler series recomputed with better anchors, delete that table's `is_estimated = TRUE`
rows first, then re-run `017`.

Verified end-to-end against a live Postgres instance: ran migrations 001–023 clean from
scratch, ran all seeds in order, spot-checked a full 2013–2027 row for population (smooth
trend both directions, real years untouched) and poverty (flat-back, interpolated-middle,
flat-forward, exactly as designed), confirmed zero negative/impossible values anywhere,
and confirmed the real-data-wins-on-conflict behavior directly.

## Not done in this pass

No new API routes for these four datasets yet — holding off per your "before I give the
go-ahead to expose the data" framing two turns ago. The data's in Postgres, validated,
and ready; say go and I'll add the endpoints and wire them into the map layers / dossier
tabs from the design pass.

---

# Third pass — exposed via API and wired into the UI

## Backend

`countyEconomyRepository/Service/Controller` extended (not duplicated) to cover
population, GDP (both bases), GDP-per-capita, poverty, working population, and GVA by
activity in one place, since they're all the same "Economy" domain for a county:

- `GET /county-economy/:code` — every economy-domain series for one county, all years
- `GET /county-economy/map?metric=population|gdp_current|gdp_constant|gdp_per_capita|poverty|working_population&year=` — one row per county, generic across all six metrics (this is the endpoint the map layer switcher calls)

Verified live against the seeded database, including a real cross-check: Mombasa's
2023 GDP-per-capita came back as 507,337 — the exact figure I'd noted from the source
document's narrative text two turns ago.

## A second pre-existing bug found and fixed

Running the full `npm run seed:all` chain for the first time (previous passes never
happened to invoke `seed:sample`) surfaced a second latent issue: `004_sample_2013.cjs`
is an old "illustrative development seed" that inserts placeholder FY2013/14 numbers —
but migration `011_insert_full_data` already seeds real FY2013/14 data, so this script
just throws a duplicate-key error on `national_budget`. It's not idempotent, and worse,
if it ever *did* succeed it would inject fake illustrative numbers alongside real ones.
Removed it from `seed:all` (left runnable standalone via `npm run seed:sample` if anyone
wants the old placeholder set on an otherwise-empty database). Confirmed no orphaned
rows were left behind by the failed run before removing it.

## Frontend

- **`enrichmentStore.js`** (new Pinia store) — fetches map-layer metric data
  (`mapMetricValues`, keyed by county_code) and per-county dossier-tab data
  (`countyEconomy`, `countyHealth`, `countyCrops`, `countyLivestock`, `countyBudget`),
  kept separate from the original `countyStore` so the original allocation/GeoJSON flow
  is untouched.
- **`MapHud.vue`** — layer switcher now lists the original 3 (Allocation/Disbursed/
  Execution) under a "FISCAL" group and the 6 new ones (Population, GDP per capita,
  Poverty rate, Health facilities, Crop yield, Execution rate (CGBIRR)) under
  "ENRICHMENT", with a crop dropdown that appears only for the crop-yield layer. Legend
  now says when a county's shown value is estimated vs. source data.
- **`CountyMap.vue`** — `metricFor`/`maxFor`/`tooltipFor` branch on whether the active
  layer is one of the 6 new ones; if so, values come from `enrichmentData` (passed down
  from `App.vue`, sourced from the new store) instead of the GeoJSON feature properties.
  Estimated-data counties render at lower fill opacity with a dashed border — an honest
  visual "this is filler" cue rather than presenting it identically to real data.
- **`CountyDossier.vue`** — rebuilt as a tab bar (Overview / Economy / Health /
  Agriculture / Budget) over five new sub-components in `components/dossier/`, each
  fetching its own slice from the enrichment store. Economy tab shows population/GDP/
  per-capita/poverty trends plus top-5 GVA sectors; Health tab shows facility totals
  with the "indicative only" caveat on the category breakdown; Agriculture tab has a
  10-crop selector with trend plus livestock; Budget tab shows the CGBIRR
  execution-by-classification breakdown and revenue arrears — all data already
  extracted and validated in the earlier passes, nothing new fabricated here.
- A shared `MiniSparkline.vue` renders real data points as filled dots and estimated
  points as hollow ones on the same line, so filler-vs-real is visible at a glance in
  every trend chart, not just the map.

## Verified step by step, exactly as asked

1. **Database**: dropped and recreated from scratch.
2. **Migrations**: all 23 applied clean (`Migrations complete!`).
3. **Seeds**: fiscal years → arms → counties → all 7 enrichment seed scripts → continuity
   filler generator — each logged its row counts, matching the earlier verified run
   exactly (reproducible).
4. **Backend running**: started the Express server against the freshly-seeded database
   and swept every endpoint — old ones (`/counties`, `/county-allocations`) to confirm
   no regressions, new ones (`/county-economy`, `/county-economy/map`, `/county-health`,
   `/county-agriculture/crops/map`, `/county-budget-performance`, `/national-projects`)
   to confirm the new data reaches the API correctly, including a filler-year check
   (2013 maize data for Mombasa comes back correctly flagged and populated, not empty).
5. **Frontend**: `vite build` succeeds (178 modules, up from 167 — confirming the new
   components were picked up), plus a static import/export sweep across the whole
   `src/` tree came back with zero issues.

## What I didn't verify

I can't launch an actual browser in this environment, so the UI is correct by code
review and successful compilation, not by watching it render. If something looks off
visually once you run it for real, that's the first place to check — not a claim I'm
making with the same confidence as the database/API layer, which I tested by hitting
it directly.


