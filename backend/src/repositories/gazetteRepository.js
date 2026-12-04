import { query } from '../config/database.js';

export const getByFiscalYearId = async (fiscalYearId) => {
  const result = await query(`
    SELECT id, fiscal_year_id, gazette_number, gazette_type,
           publication_date, effective_date, title, ministry,
           summary, source_url, document_hash, metadata,
           created_at, updated_at
    FROM treasury_gazette
    WHERE fiscal_year_id = $1
    ORDER BY publication_date DESC NULLS LAST, id DESC;
  `, [fiscalYearId]);
  return result.rows;
};

export const getById = async (id) => {
  const result = await query(`
    SELECT id, fiscal_year_id, gazette_number, gazette_type,
           publication_date, effective_date, title, ministry,
           summary, source_url, document_hash, metadata,
           created_at, updated_at
    FROM treasury_gazette
    WHERE id = $1;
  `, [id]);
  return result.rows[0] ?? null;
};
