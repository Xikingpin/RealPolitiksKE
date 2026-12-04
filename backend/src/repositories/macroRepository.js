import { query } from '../config/database.js';

export const getByFiscalYearId = async (fiscalYearId) => {
  const result = await query(`
    SELECT indicator_code, indicator_name, value_numeric, unit,
           observation_date, period_start, period_end,
           source_name, source_url, notes
    FROM macro_data
    WHERE fiscal_year_id = $1
    ORDER BY indicator_code;
  `, [fiscalYearId]);
  return result.rows;
};

export const getIndicatorHistory = async (indicatorCode) => {
  const result = await query(`
    SELECT
      fy.fiscal_year,
      fy.start_year,
      md.value_numeric,
      md.unit,
      md.indicator_code,
      md.indicator_name,
      md.observation_date,
      md.period_start,
      md.period_end,
      md.source_name,
      md.source_url,
      md.notes
    FROM macro_data md
    JOIN fiscal_years fy ON fy.id = md.fiscal_year_id
    WHERE md.indicator_code = $1
    ORDER BY fy.start_year;
  `, [indicatorCode]);
  return result.rows;
};
