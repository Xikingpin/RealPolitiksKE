const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dataPath = (f) => path.join(__dirname, 'data', f);

async function seedPoverty(client, countyIds) {
  const data = JSON.parse(fs.readFileSync(dataPath('county_poverty.json'), 'utf8'));
  const YEAR_KEY_TO_YEAR = { '2015/16': 2016, '2019': 2019, '2020': 2020, '2021': 2021, '2022': 2022 };
  let inserted = 0;
  for (const [code, row] of Object.entries(data.counties)) {
    const countyId = countyIds[code];
    if (!countyId) continue;
    for (const [yearKey, year] of Object.entries(YEAR_KEY_TO_YEAR)) {
      const rate = row[yearKey];
      if (rate == null) continue;
      await client.query(
        `INSERT INTO county_poverty (county_id, data_year, poverty_rate_pct, survey_round, is_estimated)
         VALUES ($1, $2, $3, $4, FALSE)
         ON CONFLICT (county_id, data_year) DO UPDATE SET
           poverty_rate_pct = EXCLUDED.poverty_rate_pct, survey_round = EXCLUDED.survey_round, is_estimated = FALSE`,
        [countyId, year, rate, yearKey === '2015/16' ? 'KIHBS 2015/16' : `KIHBS ${yearKey}`]
      );
      inserted += 1;
    }
  }
  return inserted;
}

async function seedWorkingPopulation(client, countyIds) {
  const data = JSON.parse(fs.readFileSync(dataPath('county_working_population.json'), 'utf8'));
  let inserted = 0;
  for (const [code, row] of Object.entries(data)) {
    const countyId = countyIds[code];
    if (!countyId) continue;
    await client.query(
      `INSERT INTO county_working_population (county_id, data_year, male, female, total, is_estimated)
       VALUES ($1, 2022, $2, $3, $4, FALSE)
       ON CONFLICT (county_id, data_year) DO UPDATE SET
         male = EXCLUDED.male, female = EXCLUDED.female, total = EXCLUDED.total, is_estimated = FALSE`,
      [countyId, row.male, row.female, row.total]
    );
    inserted += 1;
  }
  return inserted;
}

async function seedGdpPerCapita(client, countyIds) {
  const data = JSON.parse(fs.readFileSync(dataPath('county_gdp_per_capita.json'), 'utf8'));
  let inserted = 0;
  for (const [code, row] of Object.entries(data)) {
    const countyId = countyIds[code];
    if (!countyId) continue;
    for (const year of ['2019', '2020', '2021', '2022', '2023']) {
      const val = row[year];
      if (val == null) continue;
      await client.query(
        `INSERT INTO county_gdp_per_capita (county_id, data_year, gcp_per_capita_ksh, is_estimated)
         VALUES ($1, $2, $3, FALSE)
         ON CONFLICT (county_id, data_year) DO UPDATE SET gcp_per_capita_ksh = EXCLUDED.gcp_per_capita_ksh, is_estimated = FALSE`,
        [countyId, Number(year), val]
      );
      inserted += 1;
    }
  }
  return inserted;
}

async function seedGvaByActivity(client, countyIds) {
  let inserted = 0;
  for (const year of [2021, 2022, 2023]) {
    const data = JSON.parse(fs.readFileSync(dataPath(`county_gva_${year}.json`), 'utf8'));
    for (const [code, row] of Object.entries(data)) {
      const countyId = countyIds[code];
      if (!countyId) continue;
      for (const [activity, value] of Object.entries(row.activities_ksh_million || {})) {
        if (value == null) continue;
        await client.query(
          `INSERT INTO county_gva_by_activity (county_id, data_year, activity, value_ksh_million, is_estimated)
           VALUES ($1, $2, $3, $4, FALSE)
           ON CONFLICT (county_id, data_year, activity) DO UPDATE SET value_ksh_million = EXCLUDED.value_ksh_million, is_estimated = FALSE`,
          [countyId, year, activity, value]
        );
        inserted += 1;
      }
    }
  }
  return inserted;
}

async function seed() {
  console.log('🌱 Seeding poverty, working population, GDP per capita, GVA by activity (2024 Gross County Product report)...');
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    const countyIds = {};
    const { rows } = await client.query('SELECT id, county_code FROM counties');
    for (const r of rows) countyIds[r.county_code] = r.id;

    const povertyRows = await seedPoverty(client, countyIds);
    console.log(`  ✓ ${povertyRows} poverty rows (5 survey periods × up to 47 counties)`);

    const workingPopRows = await seedWorkingPopulation(client, countyIds);
    console.log(`  ✓ ${workingPopRows}/47 working-population rows (2022 only)`);

    const perCapitaRows = await seedGdpPerCapita(client, countyIds);
    console.log(`  ✓ ${perCapitaRows} GDP-per-capita rows (2019-2023 × 47 counties)`);

    const gvaRows = await seedGvaByActivity(client, countyIds);
    console.log(`  ✓ ${gvaRows} GVA-by-activity rows (2021-2023 × 47 counties × ~19 activities)`);
  } catch (error) {
    console.error('❌ Error seeding county socioeconomic data:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
