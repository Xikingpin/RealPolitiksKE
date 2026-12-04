exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE county_population (
      id BIGSERIAL PRIMARY KEY,

      county_id BIGINT NOT NULL
        REFERENCES counties(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      data_year INTEGER NOT NULL,
      population BIGINT NOT NULL,
      land_area_sq_km NUMERIC(14,2),
      population_density NUMERIC(10,2),
      is_census_actual BOOLEAN NOT NULL DEFAULT FALSE,

      source_document VARCHAR(200) NOT NULL DEFAULT '2024 Gross County Product report (KNBS)',

      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

      CONSTRAINT county_population_unique UNIQUE (county_id, data_year),
      CONSTRAINT county_population_positive_chk CHECK (population > 0)
    );

    CREATE INDEX idx_county_population_county ON county_population(county_id);
    CREATE INDEX idx_county_population_year ON county_population(data_year);

    CREATE TRIGGER trg_county_population_updated_at
      BEFORE UPDATE ON county_population
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();
  `);
};

exports.down = (pgm) => {
  pgm.sql(`DROP TABLE IF EXISTS county_population CASCADE;`);
};
