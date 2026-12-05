import { query } from '../config/database.js';

export const getCounty = async (countyCode) => {
  const r = await query('SELECT county_code, county_name FROM counties WHERE county_code = $1', [countyCode]);
  return r.rows[0] ?? null;
};

/** Rows of one staged archive dataset (read-only), with the dataset key for evidence links. */
export const getArchiveRows = async (fiscalYearId, fileName) => {
  const r = await query(
    `SELECT r.row_number, r.record_data, r.source_document, r.source_page, r.review_status, d.dataset_key
       FROM finance_archive_rows r
       JOIN finance_archive_datasets d ON d.id = r.dataset_id
      WHERE d.fiscal_year_id = $1 AND d.file_name = $2
      ORDER BY r.row_number`,
    [fiscalYearId, fileName],
  );
  return r.rows;
};

export const getSnapshot = async (countyCode, fiscalYearId) => {
  const r = await query(
    `SELECT cfs.metrics, cfs.source_document, cfs.source_pdf_page, cfs.source_printed_page, cfs.source_status
       FROM county_finance_snapshots cfs
       JOIN counties c ON c.id = cfs.county_id
      WHERE c.county_code = $1 AND cfs.fiscal_year_id = $2`,
    [countyCode, fiscalYearId],
  );
  return r.rows[0] ?? null;
};

export const getSourceRegister = async (files) => {
  if (!files.length) return [];
  const r = await query(
    `SELECT local_filename, institution, document_title, source_url, repository_record_url, local_sha256, retrieval_status
       FROM finance_archive_sources WHERE local_filename = ANY($1::text[])`,
    [files],
  );
  return r.rows;
};
