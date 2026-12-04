const { Client } = require('pg');
require('dotenv').config();

async function seed() {
  console.log('🌱 Seeding fiscal years...');
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    console.log('✅ Connected to database');

    // Generate all fiscal years from 2013 to 2026
    const values = [];
    for (let year = 2013; year <= 2026; year++) {
      const shortEnd = String((year + 1) % 100).padStart(2, "0");
      values.push(`(
        '${year}/${shortEnd}',
        ${year},
        ${year + 1},
        '${year}-07-01',
        '${year + 1}-06-30',
        ${year >= 2025},
        ${year === 2026}
      )`);
    }

    const query = `
      INSERT INTO fiscal_years (
        fiscal_year,
        start_year,
        end_year,
        start_date,
        end_date,
        is_estimated,
        is_current
      )
      VALUES ${values.join(', ')}
      ON CONFLICT (fiscal_year) DO NOTHING;
    `;

    const result = await client.query(query);
    console.log(`✅ Inserted ${result.rowCount} fiscal years`);

    // Verify
    const verify = await client.query('SELECT COUNT(*) FROM fiscal_years');
    console.log(`📊 Total fiscal years in database: ${verify.rows[0].count}`);

  } catch (error) {
    console.error('❌ Error seeding fiscal years:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();