const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function seed() {
  console.log('🌱 Seeding national project performance (NGBIRR FY2024/25)...');
  const client = new Client({ connectionString: process.env.DATABASE_URL });

  try {
    await client.connect();

    const fyResult = await client.query('SELECT id FROM fiscal_years WHERE fiscal_year = $1', ['2024/25']);
    if (fyResult.rows.length === 0) {
      throw new Error("Fiscal year '2024/25' not found — run migrations first.");
    }
    const fiscalYearId = fyResult.rows[0].id;

    const rows = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'national_project_completion_fy2024_25.json'), 'utf8'));

    // Re-runnable: replace this fiscal year's rows rather than appending duplicates.
    await client.query('DELETE FROM national_project_performance WHERE fiscal_year_id = $1', [fiscalYearId]);

    let inserted = 0;
    for (const row of rows) {
      await client.query(
        `INSERT INTO national_project_performance
           (fiscal_year_id, state_department, programme, sub_programme, key_output, indicator, target_value, achieved_value, variance, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [fiscalYearId, row.state_department, row.programme, row.sub_programme, row.key_output,
         row.indicator, row.target, row.achieved, row.variance, row.note || null]
      );
      inserted += 1;
    }
    console.log(`✅ Inserted ${inserted} project-performance rows`);
    console.log('  (Re-runnable: existing rows for this fiscal year are replaced on each run.)');
  } catch (error) {
    console.error('❌ Error seeding national project performance:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
