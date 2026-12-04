import { query } from '../config/database.js';

export const getOverview = async (fiscalYear) => {
  const result = await query(`
    WITH archive AS (
      SELECT
        fy.fiscal_year,
        COUNT(d.id)::int AS dataset_count,
        COALESCE(SUM(d.actual_row_count), 0)::bigint AS staged_row_count,
        COUNT(d.id) FILTER (WHERE d.dataset_role = 'FINANCIAL_OR_OVERSIGHT_STAGING')::int AS financial_datasets,
        COUNT(d.id) FILTER (WHERE d.dataset_role = 'QA_AND_CONTROL_DATA')::int AS qa_datasets,
        COUNT(d.id) FILTER (WHERE d.dataset_role = 'REFERENCE_AND_PROVENANCE')::int AS provenance_datasets,
        COUNT(d.id) FILTER (WHERE d.dataset_role = 'RAW_EXTRACTION_SUPPORT')::int AS support_datasets,
        COUNT(d.id) FILTER (WHERE d.hash_verified AND d.row_count_verified)::int AS verified_datasets,
        COUNT(d.id) FILTER (WHERE d.promote_to_curated)::int AS promoted_datasets
      FROM fiscal_years fy
      LEFT JOIN finance_archive_datasets d ON d.fiscal_year_id = fy.id
      WHERE fy.fiscal_year = $1
      GROUP BY fy.id, fy.fiscal_year
    ), source_count AS (
      SELECT COUNT(*)::int AS source_documents
      FROM finance_archive_sources s
      JOIN fiscal_years fy ON fy.id = s.archive_fiscal_year_id
      WHERE fy.fiscal_year = $1
    )
    SELECT archive.*, source_count.source_documents
    FROM archive CROSS JOIN source_count;
  `, [fiscalYear]);
  return result.rows[0] ?? null;
};

export const getDatasets = async (fiscalYear) => {
  const result = await query(`
    SELECT d.dataset_key, d.file_name, d.dataset_role,
           d.expected_row_count, d.expected_column_count, d.file_size_bytes,
           d.sha256, d.include_in_raw_import, d.promote_to_curated,
           d.superseded_or_duplicate, d.loader_note,
           d.actual_row_count, d.hash_verified, d.row_count_verified
    FROM finance_archive_datasets d
    JOIN fiscal_years fy ON fy.id = d.fiscal_year_id
    WHERE fy.fiscal_year = $1
    ORDER BY
      CASE d.dataset_role
        WHEN 'FINANCIAL_OR_OVERSIGHT_STAGING' THEN 1
        WHEN 'QA_AND_CONTROL_DATA' THEN 2
        WHEN 'REFERENCE_AND_PROVENANCE' THEN 3
        WHEN 'RAW_EXTRACTION_SUPPORT' THEN 4
        ELSE 5
      END,
      d.file_name;
  `, [fiscalYear]);
  return result.rows;
};

export const getDatasetRows = async (fiscalYear, datasetKey, { page, pageSize, search }) => {
  const params = [fiscalYear, datasetKey];
  let searchClause = '';
  if (search) {
    params.push(`%${search}%`);
    searchClause = `AND r.record_data::text ILIKE $${params.length}`;
  }
  const countResult = await query(`
    SELECT COUNT(*)::int AS total
    FROM finance_archive_rows r
    JOIN finance_archive_datasets d ON d.id = r.dataset_id
    JOIN fiscal_years fy ON fy.id = d.fiscal_year_id
    WHERE fy.fiscal_year = $1 AND d.dataset_key = $2 ${searchClause};
  `, params);
  const total = countResult.rows[0]?.total ?? 0;
  params.push(pageSize, (page - 1) * pageSize);
  const rowsResult = await query(`
    SELECT r.row_number, r.record_data, r.source_document, r.source_page,
           r.source_location, r.review_status
    FROM finance_archive_rows r
    JOIN finance_archive_datasets d ON d.id = r.dataset_id
    JOIN fiscal_years fy ON fy.id = d.fiscal_year_id
    WHERE fy.fiscal_year = $1 AND d.dataset_key = $2 ${searchClause}
    ORDER BY r.row_number
    LIMIT $${params.length - 1} OFFSET $${params.length};
  `, params);
  return { rows: rowsResult.rows, total, page, page_size: pageSize, page_count: Math.ceil(total / pageSize) };
};

export const getSources = async (fiscalYear) => {
  const result = await query(`
    SELECT source_key, institution, document_title, fiscal_year_or_period,
           document_type, source_url, repository_record_url, local_filename,
           local_file_size_bytes, local_sha256, pdf_pages, access_mode,
           retrieval_status, review_status, notes
    FROM finance_archive_sources s
    JOIN fiscal_years fy ON fy.id = s.archive_fiscal_year_id
    WHERE fy.fiscal_year = $1
    ORDER BY institution, document_title;
  `, [fiscalYear]);
  return result.rows;
};
