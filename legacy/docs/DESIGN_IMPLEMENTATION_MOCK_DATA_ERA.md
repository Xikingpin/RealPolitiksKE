> **QUARANTINED / SUPERSEDED.** Describes the FY2024/25-era or mock-data build and contradicts the current project rules (see `CLAUDE.md`). Kept for provenance only. Do not follow its instructions.

# Design implementation pass — what changed, what was found, what is deferred

Verified on a clean database through to a headless-browser run (see `verification/`). Everything
below marked "done" was exercised in that run; everything marked "deferred" was not built.

## Root causes found while verifying (these were not in the brief)

1. **Blank charts were a Chart.js registration bug, not a layout problem.** `MacroChart`,
   `PieChart`, `RevenueExpChart` and `DefenseTab` registered scales/elements/plugins but never the
   chart *controllers* (`BarController`, `LineController`, `DoughnutController`/`PieController`).
   In Chart.js v4 that throws `"bar" is not a registered controller` and leaves an empty canvas.
   Fixed in all four files. This is why Economy and National Budget showed titles over empty space.
2. **Inflation chart asked the API for a code that doesn't exist.** `fiscalStore` requested
   `INFLATION_AVG`; the database holds `INFLATION`. (`/macro/indicators/INFLATION/history` → 14 points,
   `.../INFLATION_AVG/history` → error.) Fixed.
3. **`county_allocations` is empty on any fresh install.** Migration 013 loops over the `counties`
   table, but counties are inserted by `seed:counties`, which runs *after* migrations. Added
   `seeds/005_county_allocations.cjs` (re-applies 013's logic once counties exist; skips if rows
   already exist) and wired it into `seed:all`. Result on a clean DB: 3,948 rows (47 × 14 × 6).
4. **`seed:projects` duplicated rows on re-run** (26 → 52). `015` now replaces that fiscal year's rows.
5. The "FY 202405" typo flagged in the first review does **not** exist — it was a video-resolution
   artifact. The source renders "FY 2024/25".

## Done

| Area | Change |
|---|---|
| Navigation | Defense unlinked from the product; **Agriculture**, **Mining & Energy**, **National Projects** added. `DefenseTab.vue` and the defense API remain on disk, unreferenced. |
| Fiscal-year control | New `FiscalYearSelector.vue` in the header: prev/next, a 14-year grid popover, arrow-key navigation, Escape to close, and the **play-through-years** feature moved here. The bottom chronology bar (`BottomControls.vue`) is removed and the dock/rail layout offsets reclaimed. |
| Gazette | The permanent Gazette feed is removed from the Overview dock. The Gazette tab now has search, category chips, newest-first ordering and a count. |
| Charts | New `ChartContainer.vue` (data / loading / empty-with-reason / error — never a bare title) wraps every Economy and National Budget chart. Nominal GDP now says plainly why it is empty instead of showing a blank box. |
| Economy / National Budget | Charts render; plain-language captions; ledger rebuilt as a table with share-of-expenditure bars. |
| Counties | Searchable, region-filtered list **ranked by whichever map layer is active** (change the layer, the ranking changes). Selecting a county from the list or command palette now also flies the map to it (previously only map clicks did). |
| Government | Constitutional roles, combined national figures, an explicit "vote-level allocation not loaded" status per arm (no invented split), and a money-flow diagram using the loaded budget figures. |
| Parliament | Summary tiles, house filter, search, status badges. |
| Agriculture | Real data: crop selector, national production trend (real vs. carried-forward points distinguished), top-producing counties, national livestock. Two new endpoints: `GET /county-agriculture/crops/national`, `GET /county-agriculture/livestock/national`. "Show on map" drives the existing crop layer. |
| National Projects | Real NGBIRR data (26 programme outputs) with search, department filter, progress-vs-target bars and a worst-first status. |
| Mining & Energy | Built, with **no figures**. Every panel states it is empty and names the most promising already-uploaded source (electricity generation and fuel prices in the KNBS Leading Economic Indicators report). |
| Map | Basemap labels are dimmed (not removed — see below). |
| Type scale | The smallest values raised toward the documented minimums via overrides. |

## Deferred / not done — please read

- **National figures are still the original mock dataset.** Headline GDP growth, inflation,
  population, revenue, expenditure and the Government/National Budget numbers come from the seeded
  placeholder `national_budget`/`macro_data` rows. The real Statistical Annex data is extracted but
  not loaded (that work was paused). Nominal GDP therefore shows an empty state, and Debt/GDP shows "—".
- **Basemap labels are dimmed, not removed.** OpenStreetMap raster tiles bake labels into the image.
  True removal needs a label-free tile source.
- **Counties is a synced master/detail, not a separate left pane.** The map is always visible and
  synchronised; the ranked list and the dossier share the right-hand dock. A dedicated three-pane
  layout and the mobile bottom-sheet were not built.
- **No per-arm Government allocation, no county-level project list, no multi-county compare.**
- **Accessibility is partial.** Focus ring, ARIA on the new selector, real `<table>`/`<th scope>`,
  and keyboard use of the year selector are done. The map itself is still not keyboard-operable;
  a global `prefers-reduced-motion` rule and a fiscal-year value cross-fade were not added (only the
  chart skeleton honours reduced motion).
- Responsive/animation/accessibility/data-presentation documents, the nine tab specs and nine
  prototypes from the brief were not completed — see `design-review/README.md`.

## Running it

```bash
cd backend
npm install
npm run migrate
npm run seed:all                 # now includes seed:allocations
node scripts/load_geojson.js     # county shapes (not part of seed:all)
npm run dev

cd ../frontend && npm install && npm run dev
```

Existing database: no migration is needed. If your `county_allocations` table is empty, run
`npm run seed:allocations` (it does nothing if rows already exist).

## What was verified (and what was not)

`verification/_verify.sh` builds a clean Postgres/PostGIS database, runs migrations and seeds, starts
the API, probes the new and fixed endpoints, builds the frontend, and drives headless Chromium through
all ten screens, the year selector, a county dossier and a phone viewport. Result: migrations clean,
3,948 allocations, 26 projects, `INFLATION` returns 14 points, **zero page or console errors**, 18
screenshots (`verification/screens/`).

Not verified: real OSM map tiles (the sandbox is offline, so the basemap is blank in the screenshots),
Firefox/Safari, screen readers, keyboard-only use beyond the year selector's design, tablet widths,
and behaviour against your own populated database.

## Files changed vs. the zip you uploaded

Backend: `package.json`; `seeds/005_county_allocations.cjs` (new); `seeds/015_…`; agriculture
controller/repository/routes/service.
Frontend: `App.vue`, `api/index.js`, `AppHeader.vue`, `CountyMap.vue`, `DashboardContent.vue`,
`constants/navigation.js`, `stores/fiscalStore.js`, `styles/geopolitik.scss`; charts `MacroChart`,
`PieChart`, `RevenueExpChart` (controller registration); tabs `Budget`, `Counties`, `Defense`
(controller registration only), `Economy`, `Gazette`, `Government`, `Overview`, `Parliament`, `Projects`.
New: `FiscalYearSelector.vue`, `charts/ChartContainer.vue`, `tabs/AgricultureTab.vue`,
`tabs/MiningEnergyTab.vue`. Removed: `BottomControls.vue`.
