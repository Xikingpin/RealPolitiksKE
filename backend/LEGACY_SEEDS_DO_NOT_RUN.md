# Legacy seed files are not part of the FY2013/14 build

The active database build is `npm run seed` from the project root (or `npm run seed` inside `backend`). It uses `seeds/run.js` and the manifest-controlled CSV bundle under `seeds/data/fy2013_14`.

The old one-off seed scripts are retained as historical project material only. Do not run `004_sample_2013.cjs`, `005_county_allocations.cjs`, `010_*` through `017_*`, or the old `migrations/011_*` and `migrations/013_*` through `migrations/016_*` as part of the FY2013/14 rebuild. They contain earlier sample/enrichment assumptions and generated continuity data. The active migration config points to `clean_migrations`, which contains schema creation migrations and intentionally excludes the legacy data-insertion migrations.
