import { query } from '../config/database.js';

export const getByFiscalYearId = async (fiscalYearId) => {
  const result = await query(`
    SELECT id, fiscal_year_id, house, record_type, sitting_date,
           session_number, document_number, bill_number, title,
           committee, department, status, summary, source_url,
           external_id, metadata, created_at, updated_at
    FROM parliamentary_records
    WHERE fiscal_year_id = $1
    ORDER BY sitting_date DESC NULLS LAST, id DESC;
  `, [fiscalYearId]);
  return result.rows;
};

export const getById = async (id) => {
  const result = await query(`
    SELECT id, fiscal_year_id, house, record_type, sitting_date,
           session_number, document_number, bill_number, title,
           committee, department, status, summary, source_url,
           external_id, metadata, created_at, updated_at
    FROM parliamentary_records
    WHERE id = $1;
  `, [id]);
  return result.rows[0] ?? null;
};
