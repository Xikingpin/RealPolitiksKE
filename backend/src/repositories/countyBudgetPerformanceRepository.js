import { query } from '../config/database.js';

export const getByCountyAndFiscalYear = async (countyCode, fiscalYear) => {
  const budget = await query(
    `SELECT cbp.classification, cbp.executive_revised_budget_ksh, cbp.assembly_revised_budget_ksh,
            cbp.executive_expenditure_ksh, cbp.assembly_expenditure_ksh,
            cbp.executive_absorption_pct, cbp.assembly_absorption_pct
     FROM county_budget_performance cbp
     JOIN counties c ON c.id = cbp.county_id
     JOIN fiscal_years fy ON fy.id = cbp.fiscal_year_id
     WHERE c.county_code = $1 AND fy.fiscal_year = $2
     ORDER BY CASE cbp.classification
       WHEN 'total_recurrent_expenditure' THEN 1
       WHEN 'compensation_of_employees' THEN 2
       WHEN 'operations_and_maintenance' THEN 3
       WHEN 'development_expenditure' THEN 4
       WHEN 'grand_total' THEN 5 END`,
    [countyCode, fiscalYear]
  );

  const arrears = await query(
    `SELECT cra.opening_date, cra.closing_date,
            cra.opening_total_ksh_m, cra.closing_total_ksh_m,
            cra.opening_ordinary_osr_ksh_m, cra.closing_ordinary_osr_ksh_m,
            cra.opening_fif_ksh_m, cra.closing_fif_ksh_m
     FROM county_revenue_arrears cra
     JOIN counties c ON c.id = cra.county_id
     JOIN fiscal_years fy ON fy.id = cra.fiscal_year_id
     WHERE c.county_code = $1 AND fy.fiscal_year = $2`,
    [countyCode, fiscalYear]
  );

  const snapshot = await query(
    `SELECT cfs.metrics, cfs.source_document, cfs.source_pdf_page, cfs.source_printed_page, cfs.source_status
     FROM county_finance_snapshots cfs
     JOIN counties c ON c.id = cfs.county_id
     JOIN fiscal_years fy ON fy.id = cfs.fiscal_year_id
     WHERE c.county_code = $1 AND fy.fiscal_year = $2`,
    [countyCode, fiscalYear]
  );

  return { budget_by_classification: budget.rows, revenue_arrears: arrears.rows[0] || null, finance_snapshot: snapshot.rows[0] || null };
};

export const getExecutionRateAllCounties = async (fiscalYear) => {
  const result = await query(
    `SELECT c.county_code, c.county_name,
            CASE
              WHEN fy.fiscal_year = '2013/14' THEN NULLIF(cfs.metrics->>'derived_overall_absorption_pct', '')::numeric
              WHEN fy.fiscal_year = '2014/15' THEN NULLIF(cfs.metrics->>'expenditure_as_pct_of_released_funds', '')::numeric
              ELSE cbp.executive_absorption_pct
            END AS execution_rate_pct,
            (cfs.id IS NOT NULL) AS has_historical_snapshot
     FROM counties c
     LEFT JOIN fiscal_years fy ON fy.fiscal_year = $1
     LEFT JOIN county_finance_snapshots cfs ON cfs.county_id = c.id AND cfs.fiscal_year_id = fy.id
     LEFT JOIN county_budget_performance cbp ON cbp.county_id = c.id AND cbp.classification = 'grand_total' AND cbp.fiscal_year_id = fy.id
     ORDER BY c.county_code`,
    [fiscalYear]
  );
  return result.rows;
};
