# legacy/ — quarantined materials (NOT part of the active build)

Per approved decision A5, obsolete materials are **quarantined, not deleted**. Everything here is
preserved with full git history (`git log --follow`). Nothing in this folder is executed by any
npm script, CI job or the application.

**Do not run anything in this folder against a database you care about.**

| Path | What it is | Why quarantined |
|---|---|---|
| `backend/migrations/` | Original 23 migrations (mock-data era, incl. `013`–`016` data-inserting migrations) | Superseded by `backend/clean_migrations/` (schema only, no data). |
| `backend/seeds/001–017*.cjs` | Legacy seeds: sample/mock allocations, FY2024/25 enrichment, `017_generate_continuity_filler` | `017` **interpolates fabricated rows**; the others populate tables unrelated to the approved FY bundles. |
| `backend/seed-data-2024-25/*.json` | JSON inputs for the legacy FY2024/25 enrichment seeds | Unreviewed, unmanifested, not part of the SHA-256-validated bundle. |
| `docs/DATA_LAYER_FY2024_25_ERA.md` | Old data-layer description | Contradicts `CLAUDE.md`/README (documents continuity filler, 14-year mock window). |
| `docs/DESIGN_IMPLEMENTATION_MOCK_DATA_ERA.md` | Old design-implementation log | Describes the mock dataset and a 3,948-row generated allocation seed. |
| `docs/LEGACY_SEEDS_DO_NOT_RUN.md` | Original warning note | Kept for provenance. |
| `docs/verification/` | `_verify.sh` + screenshots from the mock-data era | `_verify.sh` runs `dropdb` and overwrites `backend/.env`; screenshots show data that no longer exists. |
| `docs/schema_pre_clean_build.sql` | Pre-clean-build SQL schema snapshot | Not generated from the active migrations. |
| `docs/archive-routes.txt` | Ad-hoc route listing | Superseded by tests and `docs/api/`. |
| `backend/defence/` , `backend/parliament-gazette/`, `frontend/…` | Defence, Parliament and Gazette modules (added in M1/M4) | Defence is out of scope; Parliament/Gazette tabs were replaced by Education/Health. |

Restoring an item is a plain `git mv` back; no information was removed.
