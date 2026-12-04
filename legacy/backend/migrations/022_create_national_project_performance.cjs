exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE national_project_performance (
      id BIGSERIAL PRIMARY KEY,

      fiscal_year_id BIGINT NOT NULL
        REFERENCES fiscal_years(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      state_department VARCHAR(150) NOT NULL,
      programme VARCHAR(200),
      sub_programme VARCHAR(200),
      key_output VARCHAR(300) NOT NULL,
      indicator VARCHAR(300) NOT NULL,

      target_value NUMERIC(14,2),
      achieved_value NUMERIC(14,2),
      variance NUMERIC(14,2),

      notes TEXT,

      source_document VARCHAR(200) NOT NULL DEFAULT 'Annual National Government Budget Implementation Review Report FY2024/25 (Office of the Controller of Budget)',

      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX idx_national_project_performance_fy ON national_project_performance(fiscal_year_id);
    CREATE INDEX idx_national_project_performance_dept ON national_project_performance(state_department);

    CREATE TRIGGER trg_national_project_performance_updated_at
      BEFORE UPDATE ON national_project_performance
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();
  `);
};

exports.down = (pgm) => {
  pgm.sql(`DROP TABLE IF EXISTS national_project_performance CASCADE;`);
};
