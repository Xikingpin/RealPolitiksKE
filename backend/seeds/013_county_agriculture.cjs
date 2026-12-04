const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dataPath = (f) => path.join(__dirname, 'data', f);

async function seedCrops(client, countyIds) {
  const crops = JSON.parse(fs.readFileSync(dataPath('county_food_crops.json'), 'utf8'));
  let inserted = 0;
  for (const [crop, byCounty] of Object.entries(crops)) {
    for (const [code, row] of Object.entries(byCounty)) {
      const countyId = countyIds[code];
      if (!countyId) continue;
      for (const [year, vals] of Object.entries(row.years || {})) {
        if (vals.area_ha == null && vals.production_tonnes == null) continue;
        await client.query(
          `INSERT INTO county_crop_production (county_id, crop, data_year, area_ha, production_tonnes)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (county_id, crop, data_year) DO UPDATE SET
             area_ha = EXCLUDED.area_ha, production_tonnes = EXCLUDED.production_tonnes`,
          [countyId, crop, Number(year), vals.area_ha, vals.production_tonnes]
        );
        inserted += 1;
      }
    }
  }
  return inserted;
}

async function seedLivestock(client, countyIds) {
  const files = [
    { file: 'county_livestock_csg_2023.json', species_group: 'cattle_sheep_goats' },
    { file: 'county_livestock_dch_2023.json', species_group: 'donkeys_camels_hives' },
    { file: 'county_livestock_poultry_2023.json', species_group: 'pigs_rabbits_poultry' },
  ];
  let inserted = 0;
  for (const { file, species_group } of files) {
    const data = JSON.parse(fs.readFileSync(dataPath(file), 'utf8'));
    for (const [code, row] of Object.entries(data)) {
      const countyId = countyIds[code];
      if (!countyId) continue;
      const { county, ...metrics } = row;
      await client.query(
        `INSERT INTO county_livestock (county_id, species_group, data_year, metrics)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (county_id, species_group, data_year) DO UPDATE SET metrics = EXCLUDED.metrics`,
        [countyId, species_group, 2023, JSON.stringify(metrics)]
      );
      inserted += 1;
    }
  }
  return inserted;
}

async function seed() {
  console.log('🌱 Seeding county agriculture (National Agriculture Production Report 2024)...');
  const client = new Client({ connectionString: process.env.DATABASE_URL });

  try {
    await client.connect();
    const countyIds = {};
    const { rows } = await client.query('SELECT id, county_code FROM counties');
    for (const r of rows) countyIds[r.county_code] = r.id;

    const cropRows = await seedCrops(client, countyIds);
    const livestockRows = await seedLivestock(client, countyIds);
    console.log(`✅ Upserted ${cropRows} crop-year rows and ${livestockRows} livestock rows`);
  } catch (error) {
    console.error('❌ Error seeding agriculture data:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
