import pg from 'pg';
import { assertSafeTestDatabase } from './dbSafety.js';

const { Pool } = pg;

// Approved decision A1 + M2: under NODE_ENV=test the process may only ever connect to a *_test / *_ci
// database on localhost. Tests normally inject a fake query function and never open a connection.
if (process.env.NODE_ENV === 'test' && process.env.DATABASE_URL) {
  assertSafeTestDatabase(process.env.DATABASE_URL);
}

let pool = null;
const getPool = () => {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: Number(process.env.DB_POOL_MAX || 20),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
    pool.on('error', (error) => { console.error('Unexpected PostgreSQL pool error:', error.message); });
  }
  return pool;
};

let queryImpl = (text, params) => getPool().query(text, params);

export const query = (text, params) => queryImpl(text, params);
export const getClient = () => getPool().connect();

/** Test seam: only available when NODE_ENV=test. */
export const __setQueryImpl = (fn) => {
  if (process.env.NODE_ENV !== 'test') throw new Error('__setQueryImpl is only available when NODE_ENV=test.');
  queryImpl = fn ?? ((text, params) => getPool().query(text, params));
};

export default { query, getClient };
