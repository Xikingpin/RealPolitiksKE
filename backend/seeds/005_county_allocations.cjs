const { Client } = require('pg');
require('dotenv').config();

// Migration 013 generates county_allocations by looping over the `counties` table — but counties
// are inserted by `npm run seed:counties`, which runs AFTER migrations, so on a fresh database
// 013 inserts nothing. This script re-applies the exact same generation logic once counties exist.
// It is idempotent: if allocations are already present it does nothing.
async function seed() {
  console.log('🌱 Seeding county allocations (re-applying migration 013 logic now that counties exist)...');
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    const existing = await client.query('SELECT COUNT(*)::int AS n FROM county_allocations');
    if (existing.rows[0].n > 0) {
      console.log(`✅ county_allocations already has ${existing.rows[0].n} rows — nothing to do`);
      return;
    }
    const counties = await client.query('SELECT COUNT(*)::int AS n FROM counties');
    if (counties.rows[0].n === 0) throw new Error('No counties found — run `npm run seed:counties` first.');

    const migration = require('../migrations/013_seed_county_allocations.cjs');
    const statements = [];
    await migration.up({ sql: (text) => statements.push(text) });
    await client.query(statements.join('\n'));

    const after = await client.query('SELECT COUNT(*)::int AS n FROM county_allocations');
    console.log(`✅ Inserted ${after.rows[0].n} county allocation rows`);
  } catch (error) {
    console.error('❌ Error seeding county allocations:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}
seed();
