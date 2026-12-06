/* eslint-disable */
// PENDING APPROVAL. Adds nullable classification columns (decision A2). No backfill: NULL = unmapped.
const TABLES = ['national_budget', 'county_finance_snapshots', 'county_population', 'county_crop_production'];
const EVIDENCE = "('OFFICIAL','DERIVED','OFFICIAL_ESTIMATE','MODELLED','DEMO')";
const VERIFICATION = "('PENDING_REVIEW','SOURCE_CHECKED','CROSS_CHECKED','DISPUTED','SUPERSEDED')";

exports.up = (pgm) => {
  for (const t of TABLES) {
    pgm.sql(`ALTER TABLE ${t}
      ADD COLUMN evidence_class VARCHAR(20) CHECK (evidence_class IS NULL OR evidence_class IN ${EVIDENCE}),
      ADD COLUMN verification_status VARCHAR(20) CHECK (verification_status IS NULL OR verification_status IN ${VERIFICATION});`);
  }
};

exports.down = (pgm) => {
  for (const t of TABLES) pgm.sql(`ALTER TABLE ${t} DROP COLUMN evidence_class, DROP COLUMN verification_status;`);
};
