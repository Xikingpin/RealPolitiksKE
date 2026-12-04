const { Client } = require('pg');
require('dotenv').config();

async function seed() {
  console.log('🌱 Seeding arms of government...');
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    console.log('✅ Connected to database');

    const query = `
      INSERT INTO arms_of_government (code, name, description)
      VALUES 
        ('EXECUTIVE', 'Executive', 'The executive arm of the Government of Kenya.'),
        ('LEGISLATURE', 'Legislature', 'The legislative arm consisting of Parliament.'),
        ('JUDICIARY', 'Judiciary', 'The judicial arm of the Government of Kenya.')
      ON CONFLICT (code) DO NOTHING;
    `;

    const result = await client.query(query);
    console.log(`✅ Inserted ${result.rowCount} arms of government`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();