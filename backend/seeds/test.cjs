const { Client } = require('pg');
require('dotenv').config();

async function test() {
  console.log('Testing database connection...');
  console.log('Target:', (() => { try { const u = new URL(process.env.DATABASE_URL); return `${u.hostname}:${u.port}${u.pathname}`; } catch { return '(DATABASE_URL missing or invalid)'; } })());
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    console.log('✅ Connected to database!');
    
    const result = await client.query('SELECT COUNT(*) FROM fiscal_years');
    console.log(`📊 Number of fiscal years: ${result.rows[0].count}`);
    
    console.log('✅ Test complete!');
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

test();