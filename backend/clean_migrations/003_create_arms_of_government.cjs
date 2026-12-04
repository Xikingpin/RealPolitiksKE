exports.up = (pgm) => {
    pgm.sql(`
      CREATE TABLE arms_of_government (
        id BIGSERIAL PRIMARY KEY,
        code VARCHAR(30) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
  
      CREATE INDEX idx_arms_of_government_name
        ON arms_of_government(name);
  
      CREATE TRIGGER trg_arms_of_government_updated_at
        BEFORE UPDATE ON arms_of_government
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    `);
  };
  
  exports.down = (pgm) => {
    pgm.sql(`DROP TABLE IF EXISTS arms_of_government CASCADE;`);
  };