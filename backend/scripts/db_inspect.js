// READ-ONLY inspection of schemas, tables and row counts. Runs inside a READ ONLY transaction.
import 'dotenv/config';
import pg from 'pg';
import { describeTarget } from '../src/config/dbSafety.js';

const url = process.env.DATABASE_URL;
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query('BEGIN READ ONLY');
  console.log(`READ-ONLY inspection of ${describeTarget(url)}\n`);
  const ext = await client.query('SELECT extname, extversion FROM pg_extension ORDER BY 1');
  console.log('Extensions:', ext.rows.map((r) => `${r.extname}@${r.extversion}`).join(', ') || '(none)');
  const tables = await client.query(`SELECT table_schema, table_name FROM information_schema.tables
    WHERE table_type='BASE TABLE' AND table_schema NOT IN ('pg_catalog','information_schema','tiger','tiger_data','topology')
    ORDER BY 1,2`);
  const out = [];
  for (const t of tables.rows) {
    const c = await client.query(`SELECT COUNT(*)::bigint AS n FROM "${t.table_schema}"."${t.table_name}"`);
    out.push({ schema: t.table_schema, table: t.table_name, rows: Number(c.rows[0].n) });
  }
  console.table(out);
  const foreign = out.filter((r) => ['source', 'raw_ingest', 'finance', 'oversight', 'qa'].includes(r.schema));
  console.log(foreign.length ? `\nNOTE: ${foreign.length} table(s) exist in schemas not owned by this repo. A reset would have destroyed them.` : '\nNo tables found in the non-repo schemas.');
  await client.query('ROLLBACK');
} finally { await client.end(); }
