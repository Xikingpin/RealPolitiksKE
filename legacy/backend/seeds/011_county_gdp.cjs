const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function loadOne(client, countyIds, file, basis) {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', file), 'utf8'));
  let inserted = 0;
  for (const [code, row] of Object.entries(data)) {
    const countyId = countyIds[code];
    if (!countyId) { console.warn(`  ! no county row for code ${code}`); continue; }
    for (const [year, value] of Object.entries(row.values || {})) {
      if (value == null) continue;
      await client.query(
        `INSERT INTO county_gdp (county_id, data_year, price_basis, gcp_ksh_million)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (county_id, data_year, price_basis) DO UPDATE SET gcp_ksh_million = EXCLUDED.gcp_ksh_million`,
        [countyId, Number(year), basis, value]
      );
      inserted += 1;
    }
  }
  return inserted;
}

async function seed() {
  console.log('🌱 Seeding county GDP (2024 Gross County Product report)...');
  const client = new Client({ connectionString: process.env.DATABASE_URL });

  try {
    await client.connect();
    const countyIds = {};
    const { rows } = await client.query('SELECT id, county_code FROM counties');
    for (const r of rows) countyIds[r.county_code] = r.id;

    const nominalCount = await loadOne(client, countyIds, 'county_gcp_nominal.json', 'current');
    const realCount = await loadOne(client, countyIds, 'county_gcp_real.json', 'constant_2016');
    console.log(`✅ Upserted ${nominalCount} nominal + ${realCount} real GCP rows`);
  } catch (error) {
    console.error('❌ Error seeding county GDP:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
