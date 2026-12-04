const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dataPath = (f) => path.join(__dirname, 'data', f);

async function seed() {
  console.log('🌱 Seeding county budget performance (CGBIRR FY2024/25)...');
  const client = new Client({ connectionString: process.env.DATABASE_URL });

  try {
    await client.connect();

    const countyIds = {};
    const { rows: countyRows } = await client.query('SELECT id, county_code FROM counties');
    for (const r of countyRows) countyIds[r.county_code] = r.id;

    const fyResult = await client.query('SELECT id FROM fiscal_years WHERE fiscal_year = $1', ['2024/25']);
    if (fyResult.rows.length === 0) {
      throw new Error("Fiscal year '2024/25' not found — run migrations first (it is seeded as part of 011_insert_full_data).");
    }
    const fiscalYearId = fyResult.rows[0].id;

    // -- Budget by economic classification --
    const budgetData = JSON.parse(fs.readFileSync(dataPath('county_budget_performance_fy2024_25.json'), 'utf8'));
    let budgetRows = 0;
    for (const [code, row] of Object.entries(budgetData)) {
      const countyId = countyIds[code];
      if (!countyId) { console.warn(`  ! no county row for code ${code}`); continue; }
      for (const [classification, vals] of Object.entries(row.budget_by_classification || {})) {
        if (!vals) continue;
        await client.query(
          `INSERT INTO county_budget_performance
             (county_id, fiscal_year_id, classification, executive_revised_budget_ksh, assembly_revised_budget_ksh,
              executive_expenditure_ksh, assembly_expenditure_ksh, executive_absorption_pct, assembly_absorption_pct)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (county_id, fiscal_year_id, classification) DO UPDATE SET
             executive_revised_budget_ksh = EXCLUDED.executive_revised_budget_ksh,
             assembly_revised_budget_ksh = EXCLUDED.assembly_revised_budget_ksh,
             executive_expenditure_ksh = EXCLUDED.executive_expenditure_ksh,
             assembly_expenditure_ksh = EXCLUDED.assembly_expenditure_ksh,
             executive_absorption_pct = EXCLUDED.executive_absorption_pct,
             assembly_absorption_pct = EXCLUDED.assembly_absorption_pct`,
          [countyId, fiscalYearId, classification, vals.executive_revised_budget_ksh, vals.assembly_revised_budget_ksh,
           vals.executive_expenditure_ksh, vals.assembly_expenditure_ksh, vals.executive_absorption_pct, vals.assembly_absorption_pct]
        );
        budgetRows += 1;
      }
    }
    console.log(`  ✓ ${budgetRows} budget-classification rows (${Object.keys(budgetData).length}/47 counties — Bungoma's summary table did not extract cleanly from the source PDF and needs a manual pull)`);

    // -- Revenue arrears --
    const arrearsData = JSON.parse(fs.readFileSync(dataPath('county_revenue_arrears_fy2024_25.json'), 'utf8'));
    let arrearsRows = 0;
    for (const [code, row] of Object.entries(arrearsData)) {
      const countyId = countyIds[code];
      if (!countyId) { console.warn(`  ! no county row for code ${code}`); continue; }
      const open = row.arrears_open_2024_07_01, close = row.arrears_close_2025_06_30;
      await client.query(
        `INSERT INTO county_revenue_arrears
           (county_id, fiscal_year_id, opening_date, closing_date,
            opening_ordinary_osr_ksh_m, opening_fif_ksh_m, opening_other_revenue_ksh_m, opening_total_ksh_m,
            closing_ordinary_osr_ksh_m, closing_fif_ksh_m, closing_other_revenue_ksh_m, closing_total_ksh_m)
         VALUES ($1, $2, '2024-07-01', '2025-06-30', $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (county_id, fiscal_year_id) DO UPDATE SET
           opening_ordinary_osr_ksh_m = EXCLUDED.opening_ordinary_osr_ksh_m,
           opening_fif_ksh_m = EXCLUDED.opening_fif_ksh_m,
           opening_other_revenue_ksh_m = EXCLUDED.opening_other_revenue_ksh_m,
           opening_total_ksh_m = EXCLUDED.opening_total_ksh_m,
           closing_ordinary_osr_ksh_m = EXCLUDED.closing_ordinary_osr_ksh_m,
           closing_fif_ksh_m = EXCLUDED.closing_fif_ksh_m,
           closing_other_revenue_ksh_m = EXCLUDED.closing_other_revenue_ksh_m,
           closing_total_ksh_m = EXCLUDED.closing_total_ksh_m`,
        [countyId, fiscalYearId, open.ordinary_osr, open.fif, open.other_revenue, open.total,
         close.ordinary_osr, close.fif, close.other_revenue, close.total]
      );
      arrearsRows += 1;
    }
    console.log(`  ✓ ${arrearsRows}/47 revenue-arrears rows`);
  } catch (error) {
    console.error('❌ Error seeding county budget performance:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
