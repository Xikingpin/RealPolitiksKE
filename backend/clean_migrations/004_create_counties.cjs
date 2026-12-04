exports.up = (pgm) => {
    pgm.sql(`
      CREATE TABLE counties (
        id BIGSERIAL PRIMARY KEY,
        county_code CHAR(3) NOT NULL UNIQUE,
        county_name VARCHAR(100) NOT NULL UNIQUE,
  
        boundary geometry(MULTIPOLYGON, 4326),
  
        area_km2 NUMERIC(14,2),
        capital VARCHAR(100),
        region VARCHAR(100),
  
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
        CONSTRAINT county_code_format_chk
          CHECK (county_code ~ '^(00[1-9]|0[1-4][0-9])$'),
  
        CONSTRAINT county_code_range_chk
          CHECK (
            CAST(county_code AS INTEGER) BETWEEN 1 AND 47
          ),
  
        CONSTRAINT county_area_chk
          CHECK (area_km2 IS NULL OR area_km2 > 0),
  
        CONSTRAINT county_boundary_valid_chk
          CHECK (
            boundary IS NULL OR ST_IsValid(boundary)
          )
      );
  
      CREATE INDEX idx_counties_code
        ON counties(county_code);
  
      CREATE INDEX idx_counties_name
        ON counties(county_name);
  
      CREATE INDEX idx_counties_boundary_gist
        ON counties USING GIST(boundary);
  
      CREATE TRIGGER trg_counties_updated_at
        BEFORE UPDATE ON counties
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    `);
  };
  
  exports.down = (pgm) => {
    pgm.sql(`DROP TABLE IF EXISTS counties CASCADE;`);
  };