exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE macro_data (
      id BIGSERIAL PRIMARY KEY,

      fiscal_year_id BIGINT NOT NULL
        REFERENCES fiscal_years(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      indicator_code VARCHAR(60) NOT NULL,
      indicator_name VARCHAR(200) NOT NULL,

      observation_date DATE,
      period_start DATE,
      period_end DATE,

      value_numeric NUMERIC(20,6) NOT NULL,
      unit VARCHAR(50) NOT NULL,

      source_name VARCHAR(200),
      source_url TEXT,

      notes TEXT,

      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

      CONSTRAINT macro_period_chk
        CHECK (
          period_end IS NULL
          OR period_start IS NULL
          OR period_end >= period_start
        )
    );

    CREATE INDEX idx_macro_data_fiscal_year
      ON macro_data (fiscal_year_id);

    CREATE INDEX idx_macro_data_indicator
      ON macro_data (indicator_code);

    CREATE INDEX idx_macro_data_observation_date
      ON macro_data (observation_date);

    CREATE INDEX idx_macro_data_fiscal_indicator
      ON macro_data (fiscal_year_id, indicator_code);

    CREATE INDEX idx_macro_data_indicator_date
      ON macro_data (indicator_code, observation_date);

    CREATE TRIGGER trg_macro_data_updated_at
    BEFORE UPDATE ON macro_data
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();
  `);
};

exports.down = (pgm) => {
  pgm.sql(`DROP TABLE IF EXISTS macro_data CASCADE;`);
};