exports.up = (pgm) => {
    pgm.sql(`
      CREATE EXTENSION IF NOT EXISTS postgis;
      CREATE EXTENSION IF NOT EXISTS pg_trgm;
  
      CREATE OR REPLACE FUNCTION set_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);
  };
  
  exports.down = (pgm) => {
    pgm.sql(`
      DROP FUNCTION IF EXISTS set_updated_at();
    `);
  };