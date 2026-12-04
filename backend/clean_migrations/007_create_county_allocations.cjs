exports.up = (pgm) => {
    pgm.sql(`
      CREATE TABLE county_allocations (
        id BIGSERIAL PRIMARY KEY,
  
        fiscal_year_id BIGINT NOT NULL
          REFERENCES fiscal_years(id)
          ON UPDATE CASCADE
          ON DELETE RESTRICT,
  
        county_id BIGINT NOT NULL
          REFERENCES counties(id)
          ON UPDATE CASCADE
          ON DELETE RESTRICT,
  
        allocation_type VARCHAR(80) NOT NULL,
        sector VARCHAR(150),
  
        program_code VARCHAR(100),
        program_name VARCHAR(250),
  
        approved_amount NUMERIC(20,2) NOT NULL DEFAULT 0,
        revised_amount NUMERIC(20,2) NOT NULL DEFAULT 0,
        actual_disbursed NUMERIC(20,2) NOT NULL DEFAULT 0,
  
        notes TEXT,
  
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
        CONSTRAINT county_allocation_amounts_chk
          CHECK (
            approved_amount >= 0
            AND revised_amount >= 0
            AND actual_disbursed >= 0
          )
      );
  
      CREATE INDEX idx_county_allocations_fiscal_year
        ON county_allocations(fiscal_year_id);
  
      CREATE INDEX idx_county_allocations_county
        ON county_allocations(county_id);
  
      CREATE INDEX idx_county_allocations_type
        ON county_allocations(allocation_type);
  
      CREATE INDEX idx_county_allocations_sector
        ON county_allocations(sector);
  
      CREATE INDEX idx_county_allocations_fiscal_county
        ON county_allocations(fiscal_year_id, county_id);
  
      CREATE INDEX idx_county_allocations_county_type
        ON county_allocations(county_id, allocation_type);
  
      CREATE TRIGGER trg_county_allocations_updated_at
        BEFORE UPDATE ON county_allocations
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    `);
  };
  
  exports.down = (pgm) => {
    pgm.sql(`DROP TABLE IF EXISTS county_allocations CASCADE;`);
  };