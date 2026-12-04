exports.up = (pgm) => {
    pgm.sql(`
      CREATE TABLE treasury_gazette (
        id BIGSERIAL PRIMARY KEY,
  
        fiscal_year_id BIGINT NOT NULL
          REFERENCES fiscal_years(id)
          ON UPDATE CASCADE
          ON DELETE RESTRICT,
  
        gazette_number VARCHAR(100) NOT NULL UNIQUE,
        gazette_type VARCHAR(100),
  
        publication_date DATE,
        effective_date DATE,
  
        title VARCHAR(500) NOT NULL,
        ministry VARCHAR(250),
  
        summary TEXT,
  
        source_url TEXT,
        document_hash VARCHAR(128),
  
        metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
  
      CREATE INDEX idx_treasury_gazette_fiscal_year
        ON treasury_gazette(fiscal_year_id);
  
      CREATE INDEX idx_treasury_gazette_publication_date
        ON treasury_gazette(publication_date);
  
      CREATE INDEX idx_treasury_gazette_type
        ON treasury_gazette(gazette_type);
  
      CREATE INDEX idx_treasury_gazette_metadata
        ON treasury_gazette USING GIN(metadata);
  
      CREATE INDEX idx_treasury_gazette_title_trgm
        ON treasury_gazette USING GIN(title gin_trgm_ops);
  
      CREATE TRIGGER trg_treasury_gazette_updated_at
        BEFORE UPDATE ON treasury_gazette
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    `);
  };
  
  exports.down = (pgm) => {
    pgm.sql(`DROP TABLE IF EXISTS treasury_gazette CASCADE;`);
  };