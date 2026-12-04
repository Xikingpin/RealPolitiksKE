const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function seed() {
  console.log('🌱 Seeding county population (2024 Gross County Product report)...');
  const client = new Client({ connectionString: process.env.DATABASE_URL });

  try {
    await client.connect();
    const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'county_population.json'), 'utf8'));

    const countyIds = {};
    const { rows } = await client.query('SELECT id, county_code FROM counties');
    for (const r of rows) countyIds[r.county_code] = r.id;

    let inserted = 0;
    for (const [code, row] of Object.entries(data)) {
      const countyId = countyIds[code];
      if (!countyId) { console.warn(`  ! no county row for code ${code}`); continue; }

      const yearMap = {
        2019: { population: row.population_2019_census, isActual: true },
        2020: { population: row.population_2020, isActual: false },
        2021: { population: row.population_2021, isActual: false },
        2022: { population: row.population_2022, isActual: false },
        2023: { population: row.population_2023, isActual: false },
      };

      for (const [year, { population, isActual }] of Object.entries(yearMap)) {
        if (population == null) continue;
        await client.query(
          `INSERT INTO county_population (county_id, data_year, population, land_area_sq_km, population_density, is_census_actual)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (county_id, data_year) DO UPDATE SET
             population = EXCLUDED.population,
             land_area_sq_km = COALESCE(EXCLUDED.land_area_sq_km, county_population.land_area_sq_km),
             population_density = COALESCE(EXCLUDED.population_density, county_population.population_density),
             is_census_actual = EXCLUDED.is_census_actual`,
          [countyId, Number(year), population, row.land_area_sq_km, row.density_2019, isActual]
        );
        inserted += 1;
      }
    }
    console.log(`✅ Upserted ${inserted} county-year population rows`);
  } catch (error) {
    console.error('❌ Error seeding county population:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
