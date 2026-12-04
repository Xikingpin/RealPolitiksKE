exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE finance_archive_datasets (
      id BIGSERIAL PRIMARY KEY,
      fiscal_year_id BIGINT NOT NULL REFERENCES fiscal_years(id) ON UPDATE CASCADE ON DELETE RESTRICT,
      dataset_key VARCHAR(180) NOT NULL UNIQUE,
      file_name VARCHAR(255) NOT NULL,
      dataset_role VARCHAR(60) NOT NULL,
      expected_row_count INTEGER NOT NULL CHECK (expected_row_count >= 0),
      expected_column_count INTEGER NOT NULL CHECK (expected_column_count >= 0),
      file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes >= 0),
      sha256 CHAR(64) NOT NULL,
      include_in_raw_import BOOLEAN NOT NULL DEFAULT TRUE,
      promote_to_curated BOOLEAN NOT NULL DEFAULT FALSE,
      superseded_or_duplicate BOOLEAN NOT NULL DEFAULT FALSE,
      loader_note TEXT,
      actual_row_count INTEGER NOT NULL DEFAULT 0 CHECK (actual_row_count >= 0),
      hash_verified BOOLEAN NOT NULL DEFAULT FALSE,
      row_count_verified BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT finance_archive_dataset_row_count_chk CHECK (actual_row_count <= expected_row_count)
    );

    CREATE TABLE finance_archive_rows (
      id BIGSERIAL PRIMARY KEY,
      dataset_id BIGINT NOT NULL REFERENCES finance_archive_datasets(id) ON UPDATE CASCADE ON DELETE CASCADE,
      row_number INTEGER NOT NULL CHECK (row_number > 0),
      record_data JSONB NOT NULL,
      source_document VARCHAR(300),
      source_page VARCHAR(40),
      source_location TEXT,
      review_status VARCHAR(300),
      row_sha256 CHAR(64),
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT finance_archive_rows_dataset_row_uq UNIQUE (dataset_id, row_number)
    );

    CREATE INDEX idx_finance_archive_rows_dataset ON finance_archive_rows(dataset_id, row_number);
    CREATE INDEX idx_finance_archive_rows_json ON finance_archive_rows USING GIN(record_data);
    CREATE INDEX idx_finance_archive_rows_source ON finance_archive_rows(source_document);

    CREATE TABLE finance_archive_sources (
      source_key VARCHAR(255) PRIMARY KEY,
      archive_fiscal_year_id BIGINT NOT NULL REFERENCES fiscal_years(id) ON UPDATE CASCADE ON DELETE RESTRICT,
      institution VARCHAR(200),
      document_title TEXT NOT NULL,
      fiscal_year_or_period VARCHAR(40),
      document_type VARCHAR(120),
      source_url TEXT,
      repository_record_url TEXT,
      local_filename VARCHAR(255),
      local_file_size_bytes BIGINT,
      local_sha256 CHAR(64),
      pdf_pages INTEGER,
      access_mode VARCHAR(80),
      retrieval_status VARCHAR(300),
      review_status VARCHAR(300),
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    DROP TABLE IF EXISTS finance_archive_rows CASCADE;
    DROP TABLE IF EXISTS finance_archive_datasets CASCADE;
    DROP TABLE IF EXISTS finance_archive_sources CASCADE;
  `);
};
