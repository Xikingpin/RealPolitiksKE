exports.up = (pgm) => {
    pgm.sql(`
      CREATE TABLE parliamentary_records (
        id BIGSERIAL PRIMARY KEY,
  
        fiscal_year_id BIGINT NOT NULL
          REFERENCES fiscal_years(id)
          ON UPDATE CASCADE
          ON DELETE RESTRICT,
  
        house VARCHAR(30) NOT NULL,
        record_type VARCHAR(100) NOT NULL,
  
        sitting_date DATE,
  
        session_number VARCHAR(50),
        document_number VARCHAR(100),
        bill_number VARCHAR(100),
  
        title VARCHAR(500) NOT NULL,
  
        committee VARCHAR(250),
        department VARCHAR(250),
        status VARCHAR(100),
  
        summary TEXT,
  
        source_url TEXT,
        external_id VARCHAR(150),
  
        metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
        CONSTRAINT parliamentary_house_chk
          CHECK (
            house IN (
              'National Assembly',
              'Senate',
              'Joint'
            )
          ),
  
        CONSTRAINT parliamentary_external_id_uq
          UNIQUE (external_id)
      );
  
      CREATE INDEX idx_parliamentary_fiscal_year
        ON parliamentary_records(fiscal_year_id);
  
      CREATE INDEX idx_parliamentary_house
        ON parliamentary_records(house);
  
      CREATE INDEX idx_parliamentary_record_type
        ON parliamentary_records(record_type);
  
      CREATE INDEX idx_parliamentary_sitting_date
        ON parliamentary_records(sitting_date);
  
      CREATE INDEX idx_parliamentary_bill_number
        ON parliamentary_records(bill_number);
  
      CREATE INDEX idx_parliamentary_metadata
        ON parliamentary_records USING GIN(metadata);
  
      CREATE INDEX idx_parliamentary_title_trgm
        ON parliamentary_records USING GIN(title gin_trgm_ops);
  
      CREATE TRIGGER trg_parliamentary_records_updated_at
        BEFORE UPDATE ON parliamentary_records
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    `);
  };
  
  exports.down = (pgm) => {
    pgm.sql(`DROP TABLE IF EXISTS parliamentary_records CASCADE;`);
  };