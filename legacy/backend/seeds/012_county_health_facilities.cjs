const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function seed() {
  console.log('🌱 Seeding county health facilities (2024 Statistical Abstract, Tables 16.1 & 16.2)...');
  const client = new Client({ connectionString: process.env.DATABASE_URL });

  try {
    await client.connect();
    const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'county_health_facilities.json'), 'utf8'));
    const totals = data.health_facilities_total_2023 || {};
    const bedsCots = data.health_beds_cots_2023 || {};

    const countyIds = {};
    const { rows } = await client.query('SELECT id, county_code FROM counties');
    for (const r of rows) countyIds[r.county_code] = r.id;

    let inserted = 0;
    for (const [code, row] of Object.entries(totals)) {
      const countyId = countyIds[code];
      if (!countyId) { console.warn(`  ! no county row for code ${code}`); continue; }
      const bc = bedsCots[code] || {};
      await client.query(
        `INSERT INTO county_health_facilities (county_id, data_year, total_facilities, category_breakdown, beds, cots)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (county_id, data_year) DO UPDATE SET
           total_facilities = EXCLUDED.total_facilities,
           category_breakdown = EXCLUDED.category_breakdown,
           beds = EXCLUDED.beds,
           cots = EXCLUDED.cots`,
        [countyId, 2023, row.total_health_facilities_2023, JSON.stringify({
            raw_values_in_column_order: row.raw_category_values,
            note: 'Column order per Table 16.1: [Dispensary, Medical Clinic, Stand Alone, Health Centre, Medical Centre, Nursing Home, Primary Care Hospitals, (Secondary/Tertiary Hospitals...)]. Some counties have fewer values because the source table leaves a category blank rather than printing 0 — positions are not guaranteed to line up 1:1 with the label list above. Use total_facilities as the reliable figure; treat this breakdown as indicative only.'
          }), bc.beds, bc.cots]
      );
      inserted += 1;
    }
    console.log(`✅ Upserted ${inserted} county health-facility rows`);
  } catch (error) {
    console.error('❌ Error seeding health facilities:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
