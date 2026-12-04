exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE county_health_facilities (
      id BIGSERIAL PRIMARY KEY,

      county_id BIGINT NOT NULL
        REFERENCES counties(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      data_year INTEGER NOT NULL,

      total_facilities INTEGER NOT NULL,
      category_breakdown JSONB,
      beds INTEGER,
      cots INTEGER,

      source_document VARCHAR(200) NOT NULL DEFAULT '2024 Statistical Abstract (KNBS), Tables 16.1 & 16.2',

      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

      CONSTRAINT county_health_facilities_unique UNIQUE (county_id, data_year),
      CONSTRAINT county_health_facilities_positive_chk CHECK (total_facilities >= 0)
    );

    CREATE INDEX idx_county_health_facilities_county ON county_health_facilities(county_id);
    CREATE INDEX idx_county_health_facilities_year ON county_health_facilities(data_year);

    CREATE TRIGGER trg_county_health_facilities_updated_at
      BEFORE UPDATE ON county_health_facilities
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();
  `);
};

exports.down = (pgm) => {
  pgm.sql(`DROP TABLE IF EXISTS county_health_facilities CASCADE;`);
};
