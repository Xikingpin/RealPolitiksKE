exports.up = (pgm) => {
    pgm.sql(`
      CREATE TABLE national_budget (
        id BIGSERIAL PRIMARY KEY,
  
        fiscal_year_id BIGINT NOT NULL UNIQUE
          REFERENCES fiscal_years(id)
          ON UPDATE CASCADE
          ON DELETE RESTRICT,
  
        budget_estimate NUMERIC(20,2) NOT NULL DEFAULT 0,
        supplementary_estimate NUMERIC(20,2) NOT NULL DEFAULT 0,
        revised_estimate NUMERIC(20,2) NOT NULL DEFAULT 0,
        actual_expenditure NUMERIC(20,2) NOT NULL DEFAULT 0,
  
        recurrent_expenditure NUMERIC(20,2) NOT NULL DEFAULT 0,
        development_expenditure NUMERIC(20,2) NOT NULL DEFAULT 0,
  
        debt_service NUMERIC(20,2) NOT NULL DEFAULT 0,
        county_transfers NUMERIC(20,2) NOT NULL DEFAULT 0,
  
        revenue_forecast NUMERIC(20,2) NOT NULL DEFAULT 0,
        revenue_actual NUMERIC(20,2) NOT NULL DEFAULT 0,
  
        fiscal_deficit NUMERIC(20,2) NOT NULL DEFAULT 0,
  
        financing_domestic NUMERIC(20,2) NOT NULL DEFAULT 0,
        financing_external NUMERIC(20,2) NOT NULL DEFAULT 0,
  
        public_debt NUMERIC(20,2) NOT NULL DEFAULT 0,
  
        notes TEXT,
  
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
        CONSTRAINT national_budget_amounts_chk
          CHECK (
            budget_estimate >= 0
            AND supplementary_estimate >= 0
            AND revised_estimate >= 0
            AND actual_expenditure >= 0
            AND recurrent_expenditure >= 0
            AND development_expenditure >= 0
            AND debt_service >= 0
            AND county_transfers >= 0
            AND revenue_forecast >= 0
            AND revenue_actual >= 0
            AND financing_domestic >= 0
            AND financing_external >= 0
            AND public_debt >= 0
          )
      );
  
      CREATE INDEX idx_national_budget_fiscal_year
        ON national_budget(fiscal_year_id);
  
      CREATE TRIGGER trg_national_budget_updated_at
        BEFORE UPDATE ON national_budget
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    `);
  };
  
  exports.down = (pgm) => {
    pgm.sql(`DROP TABLE IF EXISTS national_budget CASCADE;`);
  };