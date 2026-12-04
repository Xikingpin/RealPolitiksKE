exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE county_gdp (
      id BIGSERIAL PRIMARY KEY,

      county_id BIGINT NOT NULL
        REFERENCES counties(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      data_year INTEGER NOT NULL,
      price_basis VARCHAR(20) NOT NULL,
      gcp_ksh_million NUMERIC(16,2) NOT NULL,

      source_document VARCHAR(200) NOT NULL DEFAULT '2024 Gross County Product report (KNBS)',

      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

      CONSTRAINT county_gdp_basis_chk CHECK (price_basis IN ('current', 'constant_2016')),
      CONSTRAINT county_gdp_unique UNIQUE (county_id, data_year, price_basis),
      CONSTRAINT county_gdp_positive_chk CHECK (gcp_ksh_million >= 0)
    );

    CREATE INDEX idx_county_gdp_county ON county_gdp(county_id);
    CREATE INDEX idx_county_gdp_year ON county_gdp(data_year);
    CREATE INDEX idx_county_gdp_basis ON county_gdp(price_basis);

    CREATE TRIGGER trg_county_gdp_updated_at
      BEFORE UPDATE ON county_gdp
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();
  `);
};

exports.down = (pgm) => {
  pgm.sql(`DROP TABLE IF EXISTS county_gdp CASCADE;`);
};
