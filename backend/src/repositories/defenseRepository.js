import { query } from '../config/database.js';

export const getByFiscalYearId = async (fiscalYearId) => {
  const result = await query(`
    SELECT id, fiscal_year_id, budget_allocation,
           supplementary_allocation, revised_estimate,
           actual_expenditure, personnel_cost,
           operations_maintenance, development_expenditure,
           procurement_expenditure, active_duty_personnel,
           civilian_personnel, source_name, source_url, notes,
           created_at, updated_at
    FROM defense_data
    WHERE fiscal_year_id = $1;
  `, [fiscalYearId]);
  return result.rows[0] ?? null;
};

export const getHistory = async () => {
  const result = await query(`
    SELECT
      fy.fiscal_year,
      fy.start_year,
      dd.budget_allocation,
      dd.supplementary_allocation,
      dd.revised_estimate,
      dd.actual_expenditure,
      dd.personnel_cost,
      dd.operations_maintenance,
      dd.development_expenditure,
      dd.procurement_expenditure,
      dd.active_duty_personnel,
      dd.civilian_personnel
    FROM defense_data dd
    JOIN fiscal_years fy ON fy.id = dd.fiscal_year_id
    ORDER BY fy.start_year;
  `);
  return result.rows;
};
