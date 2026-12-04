exports.up = (pgm) => {
  pgm.sql(`
    -- Flag existing tables so the continuity/filler system (see 024) can tell
    -- real published data apart from generated filler, on tables that predate it.
    ALTER TABLE county_population ADD COLUMN is_estimated BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE county_gdp ADD COLUMN is_estimated BOOLEAN NOT NULL DEFAULT FALSE;

    CREATE TABLE county_poverty (
      id BIGSERIAL PRIMARY KEY,
      county_id BIGINT NOT NULL REFERENCES counties(id) ON UPDATE CASCADE ON DELETE RESTRICT,
      data_year INTEGER NOT NULL,
      poverty_rate_pct NUMERIC(5,2) NOT NULL,
      survey_round VARCHAR(20),
      is_estimated BOOLEAN NOT NULL DEFAULT FALSE,
      source_document VARCHAR(200) NOT NULL DEFAULT '2024 Gross County Product report (KNBS), Table 3',
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT county_poverty_unique UNIQUE (county_id, data_year)
    );
    CREATE INDEX idx_county_poverty_county ON county_poverty(county_id);
    CREATE INDEX idx_county_poverty_year ON county_poverty(data_year);
    CREATE TRIGGER trg_county_poverty_updated_at BEFORE UPDATE ON county_poverty
      FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE county_working_population (
      id BIGSERIAL PRIMARY KEY,
      county_id BIGINT NOT NULL REFERENCES counties(id) ON UPDATE CASCADE ON DELETE RESTRICT,
      data_year INTEGER NOT NULL,
      male BIGINT,
      female BIGINT,
      total BIGINT NOT NULL,
      is_estimated BOOLEAN NOT NULL DEFAULT FALSE,
      source_document VARCHAR(200) NOT NULL DEFAULT '2024 Gross County Product report (KNBS), Table 2',
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT county_working_population_unique UNIQUE (county_id, data_year)
    );
    CREATE INDEX idx_county_working_population_county ON county_working_population(county_id);
    CREATE INDEX idx_county_working_population_year ON county_working_population(data_year);
    CREATE TRIGGER trg_county_working_population_updated_at BEFORE UPDATE ON county_working_population
      FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE county_gva_by_activity (
      id BIGSERIAL PRIMARY KEY,
      county_id BIGINT NOT NULL REFERENCES counties(id) ON UPDATE CASCADE ON DELETE RESTRICT,
      data_year INTEGER NOT NULL,
      activity VARCHAR(60) NOT NULL,
      value_ksh_million NUMERIC(14,2) NOT NULL,
      is_estimated BOOLEAN NOT NULL DEFAULT FALSE,
      source_document VARCHAR(200) NOT NULL DEFAULT '2024 Gross County Product report (KNBS), Annexes I-III',
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT county_gva_by_activity_unique UNIQUE (county_id, data_year, activity)
    );
    CREATE INDEX idx_county_gva_county ON county_gva_by_activity(county_id);
    CREATE INDEX idx_county_gva_year ON county_gva_by_activity(data_year);
    CREATE INDEX idx_county_gva_activity ON county_gva_by_activity(activity);
    CREATE TRIGGER trg_county_gva_updated_at BEFORE UPDATE ON county_gva_by_activity
      FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE county_gdp_per_capita (
      id BIGSERIAL PRIMARY KEY,
      county_id BIGINT NOT NULL REFERENCES counties(id) ON UPDATE CASCADE ON DELETE RESTRICT,
      data_year INTEGER NOT NULL,
      gcp_per_capita_ksh NUMERIC(12,2) NOT NULL,
      is_estimated BOOLEAN NOT NULL DEFAULT FALSE,
      source_document VARCHAR(200) NOT NULL DEFAULT '2024 Gross County Product report (KNBS), Annexe IV',
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT county_gdp_per_capita_unique UNIQUE (county_id, data_year)
    );
    CREATE INDEX idx_county_gdp_per_capita_county ON county_gdp_per_capita(county_id);
    CREATE TRIGGER trg_county_gdp_per_capita_updated_at BEFORE UPDATE ON county_gdp_per_capita
      FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    -- Filler/continuity flags on the two datasets that were single-snapshot-year already
    ALTER TABLE county_health_facilities ADD COLUMN is_estimated BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE county_crop_production ADD COLUMN is_estimated BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE county_livestock ADD COLUMN is_estimated BOOLEAN NOT NULL DEFAULT FALSE;
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    ALTER TABLE county_livestock DROP COLUMN IF EXISTS is_estimated;
    ALTER TABLE county_crop_production DROP COLUMN IF EXISTS is_estimated;
    ALTER TABLE county_health_facilities DROP COLUMN IF EXISTS is_estimated;
    DROP TABLE IF EXISTS county_gdp_per_capita CASCADE;
    DROP TABLE IF EXISTS county_gva_by_activity CASCADE;
    DROP TABLE IF EXISTS county_working_population CASCADE;
    DROP TABLE IF EXISTS county_poverty CASCADE;
    ALTER TABLE county_gdp DROP COLUMN IF EXISTS is_estimated;
    ALTER TABLE county_population DROP COLUMN IF EXISTS is_estimated;
  `);
};
