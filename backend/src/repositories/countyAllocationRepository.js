import { query } from '../config/database.js';

export const getByCountyAndFiscalYear = async (countyId, fiscalYearId) => {
  const result = await query(`
    SELECT id, fiscal_year_id, county_id, allocation_type, sector,
           program_code, program_name, approved_amount,
           revised_amount, actual_disbursed, notes,
           created_at, updated_at
    FROM county_allocations
    WHERE county_id = $1 AND fiscal_year_id = $2
    ORDER BY sector NULLS LAST, allocation_type, program_name;
  `, [countyId, fiscalYearId]);
  return result.rows;
};

export const getByFiscalYear = async (fiscalYearId) => {
  const result = await query(`
    SELECT
      ca.id,
      c.county_code,
      c.county_name,
      ca.allocation_type,
      ca.sector,
      ca.approved_amount,
      ca.revised_amount,
      ca.actual_disbursed,
      ca.program_code,
      ca.program_name,
      ca.notes
    FROM county_allocations ca
    JOIN counties c ON c.id = ca.county_id
    WHERE ca.fiscal_year_id = $1
    ORDER BY c.county_code, ca.sector NULLS LAST, ca.allocation_type;
  `, [fiscalYearId]);
  return result.rows;
};

export const getCountySummaryByFiscalYear = async (countyId, fiscalYearId) => {
  const result = await query(`
    SELECT
      SUM(approved_amount) AS approved_amount,
      SUM(revised_amount) AS revised_amount,
      SUM(actual_disbursed) AS actual_disbursed,
      COUNT(*)::integer AS allocation_records
    FROM county_allocations
    WHERE county_id = $1 AND fiscal_year_id = $2;
  `, [countyId, fiscalYearId]);
  return result.rows[0];
};
