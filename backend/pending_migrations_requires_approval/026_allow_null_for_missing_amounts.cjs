/* eslint-disable */
// PENDING APPROVAL. Relaxes NOT NULL DEFAULT 0 so that "missing" can be stored as NULL, never as 0.
const TABLES = {
  county_allocations: ['approved_amount', 'revised_amount', 'actual_disbursed'],
  county_revenue_arrears: [
    'opening_ordinary_osr_ksh_m', 'opening_fif_ksh_m', 'opening_other_revenue_ksh_m', 'opening_total_ksh_m',
    'closing_ordinary_osr_ksh_m', 'closing_fif_ksh_m', 'closing_other_revenue_ksh_m', 'closing_total_ksh_m',
  ],
};

exports.up = (pgm) => {
  for (const [table, cols] of Object.entries(TABLES)) {
    for (const col of cols) {
      pgm.sql(`ALTER TABLE ${table} ALTER COLUMN ${col} DROP DEFAULT, ALTER COLUMN ${col} DROP NOT NULL;`);
    }
  }
};

// Reversal fails (by design) if NULLs have since been stored; it never fabricates zeros silently.
exports.down = (pgm) => {
  for (const [table, cols] of Object.entries(TABLES)) {
    for (const col of cols) {
      pgm.sql(`ALTER TABLE ${table} ALTER COLUMN ${col} SET DEFAULT 0, ALTER COLUMN ${col} SET NOT NULL;`);
    }
  }
};
