# Migrations awaiting product-owner approval (NOT applied, NOT in `clean_migrations/`)

Decision A1/D: schema changes are isolated until explicitly authorised. Both migrations are additive/relaxing
and fully reversible (`down` provided). Nothing here is run by any npm script or CI job.

| File | Purpose | Reversible | Data touched |
|---|---|---|---|
| `026_allow_null_for_missing_amounts.cjs` | Removes `NOT NULL DEFAULT 0` from amount columns so a missing amount can be stored as NULL (rule: missing ≠ zero). | yes | none (only relaxes constraints) |
| `027_add_evidence_classification_columns.cjs` | Adds **nullable** `evidence_class` + `verification_status` columns with CHECK constraints to curated tables, so classifications can be persisted instead of computed at read time. No backfill. | yes (drops the columns) | none (new columns stay NULL) |

## How to apply, after approval
1. `npm run db:inspect` and `npm run db:backup` (a verified dump is mandatory).
2. Apply first to a disposable `*_test` database and run `npm test`.
3. Copy the file(s) into `backend/clean_migrations/` in a dedicated commit, then `npm run migrate`.
4. `npm run verify:db`.

`defense_data` also has `NOT NULL DEFAULT 0` columns; that table is part of the quarantined Defence module and is intentionally left alone.
