exports.up = (pgm) => {
    pgm.sql(`
      CREATE TABLE defense_data (
        id BIGSERIAL PRIMARY KEY,
  
        fiscal_year_id BIGINT NOT NULL UNIQUE
          REFERENCES fiscal_years(id)
          ON UPDATE CASCADE
          ON DELETE RESTRICT,
  
        budget_allocation NUMERIC(20,2) NOT NULL DEFAULT 0,
        supplementary_allocation NUMERIC(20,2) NOT NULL DEFAULT 0,
        revised_estimate NUMERIC(20,2) NOT NULL DEFAULT 0,
        actual_expenditure NUMERIC(20,2) NOT NULL DEFAULT 0,
  
        personnel_cost NUMERIC(20,2) NOT NULL DEFAULT 0,
        operations_maintenance NUMERIC(20,2) NOT NULL DEFAULT 0,
        development_expenditure NUMERIC(20,2) NOT NULL DEFAULT 0,
        procurement_expenditure NUMERIC(20,2) NOT NULL DEFAULT 0,
  
        active_duty_personnel BIGINT,
        civilian_personnel BIGINT,
  
        source_name VARCHAR(250),
        source_url TEXT,
        notes TEXT,
  
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
        CONSTRAINT defense_amounts_chk
          CHECK (
            budget_allocation >= 0
            AND supplementary_allocation >= 0
            AND revised_estimate >= 0
            AND actual_expenditure >= 0
            AND personnel_cost >= 0
            AND operations_maintenance >= 0
            AND development_expenditure >= 0
            AND procurement_expenditure >= 0
          ),
  
        CONSTRAINT defense_personnel_chk
          CHECK (
            (active_duty_personnel IS NULL OR active_duty_personnel >= 0)
            AND
            (civilian_personnel IS NULL OR civilian_personnel >= 0)
          )
      );
  
      CREATE INDEX idx_defense_fiscal_year
        ON defense_data(fiscal_year_id);
  
      CREATE INDEX idx_defense_actual_expenditure
        ON defense_data(actual_expenditure);
  
      CREATE TRIGGER trg_defense_data_updated_at
        BEFORE UPDATE ON defense_data
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    `);
  };
  
  exports.down = (pgm) => {
    pgm.sql(`DROP TABLE IF EXISTS defense_data CASCADE;`);
  };