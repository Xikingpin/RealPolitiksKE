# RealPolitiksKE / Kenya Fiscal Command

A Vue 3 + Vuetify frontend, Express API and PostgreSQL/PostGIS backend for Kenya public-finance and economic data.

## Included historical years

This build contains extracted source data for **FY 2013/14** and **FY 2014/15**. The seed also creates the 47 counties, three arms of government and both fiscal-year records. FY 2014/15 is selected as the current year by default.

The two-year data bundle contains **141 CSV datasets and 78,291 source rows**, plus **41 source-register records**. Each CSV is checked against the manifest for SHA-256, file size, row count and column count before any database changes occur.

## 1. Install

Requirements: Node.js 20+, PostgreSQL with PostGIS available, and npm.

From the project root:

```bash
npm run setup
```

## 2. Create a disposable database

Create a separate local development database, for example `realpoliticske_dev`. Do not use a production database or a database containing unrelated data.

Copy `backend/.env.example` to `backend/.env`, then configure the connection and development settings:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/realpoliticske_dev
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
ALLOW_DATABASE_RESET=NO
```

**Important — database safety (approved decision A1).** `ALLOW_DATABASE_RESET` stays `NO`. Nothing in normal development ever resets a database. Use these read-only/safe commands first:

```bash
npm run db:inspect   # READ ONLY: lists extensions, schemas, tables and row counts
npm run db:backup    # pg_dump + verification (pg_restore --list + SHA-256 sidecar) into backend/backups/
npm run verify:db    # READ ONLY: checks an already-seeded database against expected totals
```

The destructive rebuild (`npm run seed`) is only for a **disposable** `*_dev`/`*_test` database on localhost and needs all of: `ALLOW_DATABASE_RESET=YES` (set temporarily), `--confirm-reset=<exact db name>`, and `--backup-verified=<dump from db:backup, < 24 h old>`. It aborts if schemas it does not own (`source`, `raw_ingest`, `finance`, `oversight`, `qa`) exist. See `backend/src/config/dbSafety.js`. Authorisation from the product owner is required before running it against any database that holds data worth keeping.

## 3. Validate the supplied CSV data first

```bash
npm run validate:data
```

This checks the two-year manifest and every CSV without connecting to PostgreSQL or changing a database.

Expected summary:

- FY 2013/14: 114 datasets
- FY 2014/15: 27 datasets
- Combined: 141 datasets / 78,291 rows
- Source register: 41 records

## 4. Rebuild and seed both years (disposable database only)

```bash
cd backend
node seeds/run.js --confirm-reset=realpoliticske_dev --backup-verified=backups/<verified>.dump
```

The script runs only `backend/clean_migrations`, then loads both years and verifies the database. It does not run the legacy sample seed or continuity/filler seed scripts.

The seed inserts curated summary data only where there is a defensible source mapping:

- National Budget aggregates for FY 2013/14 and FY 2014/15, with basis and scope notes.
- Macro indicators with observation dates and publication-vintage notes.
- County population projections for 2013, 2014 and 2015, explicitly flagged as projections rather than census counts.
- County maize area, production and yield for the source's calendar years, not relabelled as fiscal-year totals.
- County finance snapshots for both years, retaining the Controller of Budget measure names, source references and review status.
- All extracted CSV records are also stored in the Finance Archive as JSONB source rows; none of the 141 datasets is automatically promoted to curated tables.

Expected post-load checks include 47 counties, 3 arms, 2 fiscal years, 2 national budget records, 12 macro summary observations, 141 county-population rows, 141 county-maize rows, 94 county-finance snapshots, 41 sources and 78,291 archived CSV rows. The database report must show `promoted_datasets = 0`.

## 4b. Load county boundaries (required after every seed)

The seed recreates the PostGIS extension, which removes county boundary geometries. Load them again with:

```bash
npm run load:geojson     # reads the per-county GeoJSON files in etl/data/reference/counties/ into counties.boundary
```

Without this step the map has no county shapes. This step is non-destructive for fiscal data (it only updates `counties.boundary`).

## 5. Start the application

Open two terminals from the project root.

Backend:

```bash
npm run dev:backend
```

Frontend:

```bash
npm run dev:frontend
```

Open `http://localhost:5173`. The backend health endpoint is `http://localhost:5000/health`.

## Where to test

- Use the fiscal-year selector to switch between **2013/14** and **2014/15**.
- **National Budget**: inspect revenue, expenditure, debt, financing, releases and the measurement-basis notes.
- **Economy**: inspect GDP growth, nominal GDP, population and June inflation; charts label the actual calendar year or observation date.
- **Counties**: select a county and open its dossier to inspect the Controller of Budget financial snapshot. The county-finance map uses the FY-specific denominator disclosed in its legend note.
- **Agriculture**: inspect county maize production, area and yield for calendar 2014 or 2015. Other crops and livestock remain unavailable unless source observations exist.
- **Mining & Energy**: browse the extracted mineral, electricity and petroleum tables for the selected year.
- **Finance Archive**: search and inspect every selected source dataset, original row and review note.

## Interpretation rules

- Fiscal-year values, calendar-year values, monthly observations and quarter-level values retain their original time basis. A calendar-year value is not presented as a fiscal-year total.
- CPI uses the February 2009 = 100 base. Monthly CPI values and year-on-year inflation are retained in the source archive; the curated macro summary shows the June observation at each fiscal-year close.
- Population values are 2009-census-based projections, not actual census counts.
- GDP is publication-vintage-sensitive. The archive preserves multiple KNBS vintages; the curated macro summary records the selected vintage in its notes.
- National expenditure excludes the county-government row in CoB national tables. County transfers/exchequer issues are releases, not county expenditure.
- FY 2013/14 and FY 2014/15 county measures use different source denominators. The FY 2013/14 map value is a derived overall absorption ratio; FY 2014/15 is expenditure as a percentage of released funds. Do not compare them as identical measures.
- County budget totals, national transfers received, own-source revenue, releases and actual expenditure remain separate measures.
- Empty source cells stay `NULL`, not zero. Known conflicts and extraction-review flags remain visible.
- The Auditor-General report for FY 2014/15 was unavailable when this data bundle was prepared. Controller of Budget implementation reports are not represented as independent audit opinions.
- No fabricated project outcomes, missing county statistics or missing sector data are generated to fill gaps.

## Relevant code

- Active clean migrations: `backend/clean_migrations/`
- Combined seed and CSV validation: `backend/seeds/run.js`
- Extracted datasets: `backend/seeds/data/fy2013_14/` and `backend/seeds/data/fy2014_15/`
- Combined manifest and source register: `backend/seeds/data/COMBINED_DATA_MANIFEST.csv` and `COMBINED_SOURCE_REGISTER.csv`
- Finance Archive API: `backend/src/repositories/financeArchiveRepository.js`

Obsolete migrations, seeds, seed data and documents are quarantined in `legacy/` (see `legacy/README.md`); nothing there is invoked by any script.
