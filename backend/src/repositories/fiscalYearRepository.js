import { query } from '../config/database.js';

export const getAll = async () => {
  const result = await query(`
    SELECT id, fiscal_year, start_year, end_year, start_date, end_date,
           is_estimated, is_current
    FROM fiscal_years
    ORDER BY start_year;
  `);
  return result.rows;
};

export const getById = async (id) => {
  const result = await query(`
    SELECT id, fiscal_year, start_year, end_year, start_date, end_date,
           is_estimated, is_current
    FROM fiscal_years
    WHERE id = $1;
  `, [id]);
  return result.rows[0] ?? null;
};

export const getByCode = async (fiscalYear) => {
  const result = await query(`
    SELECT id, fiscal_year, start_year, end_year, start_date, end_date,
           is_estimated, is_current
    FROM fiscal_years
    WHERE fiscal_year = $1;
  `, [fiscalYear]);
  return result.rows[0] ?? null;
};

export const getCurrent = async () => {
  const result = await query(`
    SELECT id, fiscal_year, start_year, end_year, start_date, end_date,
           is_estimated, is_current
    FROM fiscal_years
    WHERE is_current = TRUE
    LIMIT 1;
  `);
  return result.rows[0] ?? null;
};
