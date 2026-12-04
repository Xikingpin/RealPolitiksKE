exports.up = (pgm) => {
  pgm.sql(`
    ALTER TABLE county_population
      ADD COLUMN IF NOT EXISTS source_status VARCHAR(160);

    ALTER TABLE county_crop_production
      ADD COLUMN IF NOT EXISTS yield_tonnes_per_ha NUMERIC(14,6),
      ADD COLUMN IF NOT EXISTS source_status VARCHAR(160),
      ADD COLUMN IF NOT EXISTS period_basis VARCHAR(40);

    ALTER TABLE national_budget ALTER COLUMN source_pdf_page TYPE VARCHAR(140);
    ALTER TABLE national_budget ALTER COLUMN source_table TYPE VARCHAR(160);

    CREATE TABLE county_finance_snapshots (
      id BIGSERIAL PRIMARY KEY,
      county_id BIGINT NOT NULL REFERENCES counties(id) ON UPDATE CASCADE ON DELETE RESTRICT,
      fiscal_year_id BIGINT NOT NULL REFERENCES fiscal_years(id) ON UPDATE CASCADE ON DELETE RESTRICT,
      metrics JSONB NOT NULL,
      source_document VARCHAR(300) NOT NULL,
      source_pdf_page VARCHAR(40),
      source_printed_page VARCHAR(40),
      source_status VARCHAR(500) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT county_finance_snapshots_unique UNIQUE (county_id, fiscal_year_id)
    );
    CREATE INDEX idx_county_finance_snapshots_fy ON county_finance_snapshots(fiscal_year_id);
    CREATE INDEX idx_county_finance_snapshots_metrics ON county_finance_snapshots USING GIN(metrics);
    CREATE TRIGGER trg_county_finance_snapshots_updated_at
      BEFORE UPDATE ON county_finance_snapshots
      FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    DROP TABLE IF EXISTS county_finance_snapshots CASCADE;
    ALTER TABLE county_crop_production DROP COLUMN IF EXISTS period_basis;
    ALTER TABLE county_crop_production DROP COLUMN IF EXISTS source_status;
    ALTER TABLE county_crop_production DROP COLUMN IF EXISTS yield_tonnes_per_ha;
    ALTER TABLE county_population DROP COLUMN IF EXISTS source_status;
  `);
};
