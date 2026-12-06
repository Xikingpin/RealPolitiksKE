exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE county_crop_production (
      id BIGSERIAL PRIMARY KEY,

      county_id BIGINT NOT NULL
        REFERENCES counties(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      crop VARCHAR(60) NOT NULL,
      data_year INTEGER NOT NULL,

      area_ha NUMERIC(14,2),
      production_tonnes NUMERIC(14,2),

      source_document VARCHAR(200) NOT NULL DEFAULT 'National Agriculture Production Report 2024, Annexes 1-10',

      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

      CONSTRAINT county_crop_production_unique UNIQUE (county_id, crop, data_year)
    );

    CREATE INDEX idx_county_crop_production_county ON county_crop_production(county_id);
    CREATE INDEX idx_county_crop_production_crop ON county_crop_production(crop);
    CREATE INDEX idx_county_crop_production_year ON county_crop_production(data_year);

    CREATE TRIGGER trg_county_crop_production_updated_at
      BEFORE UPDATE ON county_crop_production
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();

    CREATE TABLE county_livestock (
      id BIGSERIAL PRIMARY KEY,

      county_id BIGINT NOT NULL
        REFERENCES counties(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      species_group VARCHAR(60) NOT NULL,
      data_year INTEGER NOT NULL,
      metrics JSONB NOT NULL,

      source_document VARCHAR(200) NOT NULL DEFAULT 'National Agriculture Production Report 2024, Annexes 15-26',

      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

      CONSTRAINT county_livestock_unique UNIQUE (county_id, species_group, data_year)
    );

    CREATE INDEX idx_county_livestock_county ON county_livestock(county_id);
    CREATE INDEX idx_county_livestock_species ON county_livestock(species_group);
    CREATE INDEX idx_county_livestock_year ON county_livestock(data_year);

    CREATE TRIGGER trg_county_livestock_updated_at
      BEFORE UPDATE ON county_livestock
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    DROP TABLE IF EXISTS county_livestock CASCADE;
    DROP TABLE IF EXISTS county_crop_production CASCADE;
  `);
};
