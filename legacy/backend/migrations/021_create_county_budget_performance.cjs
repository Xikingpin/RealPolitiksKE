exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE county_budget_performance (
      id BIGSERIAL PRIMARY KEY,

      county_id BIGINT NOT NULL
        REFERENCES counties(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      fiscal_year_id BIGINT NOT NULL
        REFERENCES fiscal_years(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      classification VARCHAR(60) NOT NULL,

      executive_revised_budget_ksh NUMERIC(18,2),
      assembly_revised_budget_ksh NUMERIC(18,2),
      executive_expenditure_ksh NUMERIC(18,2),
      assembly_expenditure_ksh NUMERIC(18,2),
      executive_absorption_pct NUMERIC(6,2),
      assembly_absorption_pct NUMERIC(6,2),

      source_document VARCHAR(200) NOT NULL DEFAULT 'County Governments Budget Implementation Review Report FY2024/25 (Office of the Controller of Budget, Aug 2025)',

      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

      CONSTRAINT county_budget_performance_class_chk
        CHECK (classification IN ('total_recurrent_expenditure', 'compensation_of_employees', 'operations_and_maintenance', 'development_expenditure', 'grand_total')),

      CONSTRAINT county_budget_performance_unique UNIQUE (county_id, fiscal_year_id, classification)
    );

    CREATE INDEX idx_county_budget_performance_county ON county_budget_performance(county_id);
    CREATE INDEX idx_county_budget_performance_fy ON county_budget_performance(fiscal_year_id);
    CREATE INDEX idx_county_budget_performance_class ON county_budget_performance(classification);

    CREATE TRIGGER trg_county_budget_performance_updated_at
      BEFORE UPDATE ON county_budget_performance
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();

    CREATE TABLE county_revenue_arrears (
      id BIGSERIAL PRIMARY KEY,

      county_id BIGINT NOT NULL
        REFERENCES counties(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      fiscal_year_id BIGINT NOT NULL
        REFERENCES fiscal_years(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      opening_date DATE NOT NULL,
      closing_date DATE NOT NULL,

      opening_ordinary_osr_ksh_m NUMERIC(14,2) NOT NULL DEFAULT 0,
      opening_fif_ksh_m NUMERIC(14,2) NOT NULL DEFAULT 0,
      opening_other_revenue_ksh_m NUMERIC(14,2) NOT NULL DEFAULT 0,
      opening_total_ksh_m NUMERIC(14,2) NOT NULL DEFAULT 0,

      closing_ordinary_osr_ksh_m NUMERIC(14,2) NOT NULL DEFAULT 0,
      closing_fif_ksh_m NUMERIC(14,2) NOT NULL DEFAULT 0,
      closing_other_revenue_ksh_m NUMERIC(14,2) NOT NULL DEFAULT 0,
      closing_total_ksh_m NUMERIC(14,2) NOT NULL DEFAULT 0,

      source_document VARCHAR(200) NOT NULL DEFAULT 'County Governments Budget Implementation Review Report FY2024/25 (Office of the Controller of Budget, Aug 2025), Table 2.2',

      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

      CONSTRAINT county_revenue_arrears_unique UNIQUE (county_id, fiscal_year_id)
    );

    CREATE INDEX idx_county_revenue_arrears_county ON county_revenue_arrears(county_id);
    CREATE INDEX idx_county_revenue_arrears_fy ON county_revenue_arrears(fiscal_year_id);

    CREATE TRIGGER trg_county_revenue_arrears_updated_at
      BEFORE UPDATE ON county_revenue_arrears
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    DROP TABLE IF EXISTS county_revenue_arrears CASCADE;
    DROP TABLE IF EXISTS county_budget_performance CASCADE;
  `);
};
