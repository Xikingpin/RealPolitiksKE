exports.up = (pgm) => {
    pgm.sql(`
      CREATE TABLE fiscal_years (
        id BIGSERIAL PRIMARY KEY,
        fiscal_year VARCHAR(7) NOT NULL UNIQUE,
        start_year INTEGER NOT NULL,
        end_year INTEGER NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        is_estimated BOOLEAN NOT NULL DEFAULT FALSE,
        is_current BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
        CONSTRAINT fiscal_year_format_chk
          CHECK (fiscal_year ~ '^[0-9]{4}/[0-9]{2}$'),
  
        CONSTRAINT fiscal_year_sequence_chk
          CHECK (
            end_year = start_year + 1
            AND start_year = LEFT(fiscal_year, 4)::INTEGER
            AND end_year = LEFT(fiscal_year, 4)::INTEGER + 1
          ),
  
        CONSTRAINT fiscal_year_dates_chk
          CHECK (end_date > start_date)
      );
  
      CREATE INDEX idx_fiscal_years_start_year
        ON fiscal_years(start_year);
  
      CREATE UNIQUE INDEX uq_fiscal_year_current
        ON fiscal_years(is_current)
        WHERE is_current = TRUE;
  
      CREATE TRIGGER trg_fiscal_years_updated_at
        BEFORE UPDATE ON fiscal_years
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    `);
  };
  
  exports.down = (pgm) => {
    pgm.sql(`DROP TABLE IF EXISTS fiscal_years CASCADE;`);
  };