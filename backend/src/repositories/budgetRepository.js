import { query } from '../config/database.js';

const fields = `
  id, fiscal_year_id, budget_estimate, supplementary_estimate,
  revised_estimate, actual_expenditure, recurrent_expenditure,
  development_expenditure, debt_service, county_transfers,
  revenue_forecast, revenue_actual, fiscal_deficit,
  financing_domestic, financing_external, public_debt, notes,
  source_document, source_pdf_page, source_table, source_status, measurement_basis,
  created_at, updated_at
`;

export const getByFiscalYearId = async (fiscalYearId) => {
  const result = await query(
    `SELECT ${fields} FROM national_budget WHERE fiscal_year_id = $1;`,
    [fiscalYearId]
  );
  return result.rows[0] ?? null;
};

export const getHistory = async () => {
  const result = await query(`
    SELECT
      fy.fiscal_year,
      fy.start_year,
      nb.budget_estimate,
      nb.supplementary_estimate,
      nb.revised_estimate,
      nb.actual_expenditure,
      nb.recurrent_expenditure,
      nb.development_expenditure,
      nb.revenue_forecast,
      nb.revenue_actual,
      nb.fiscal_deficit,
      nb.public_debt,
      nb.debt_service,
      nb.county_transfers,
      nb.financing_domestic,
      nb.financing_external
    FROM national_budget nb
    JOIN fiscal_years fy ON fy.id = nb.fiscal_year_id
    ORDER BY fy.start_year;
  `);
  return result.rows;
};
