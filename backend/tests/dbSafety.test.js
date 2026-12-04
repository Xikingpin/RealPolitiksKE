import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  parseDatabaseUrl, describeTarget, assertResetAllowed, assertSafeTestDatabase,
  checkVerifiedBackup, sha256File, findForeignSchemas, FOREIGN_SCHEMAS,
} from '../src/config/dbSafety.js';

const URL_DEV = 'postgresql://postgres:s3cret@localhost:5433/realpoliticske_dev';

function makeBackup({ ageHours = 0, tamper = false, toc = 12 } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kfc-bk-'));
  const dump = path.join(dir, 'x.dump');
  fs.writeFileSync(dump, 'PGDMP-fake-content');
  const meta = { sha256: sha256File(dump), tocEntries: toc, verifiedAt: new Date(Date.now() - ageHours * 36e5).toISOString() };
  fs.writeFileSync(`${dump}.verified.json`, JSON.stringify(meta));
  if (tamper) fs.appendFileSync(dump, 'x');
  return dump;
}

test('describeTarget never leaks the password', () => {
  const s = describeTarget(URL_DEV);
  assert.equal(s, 'postgres@localhost:5433/realpoliticske_dev');
  assert.ok(!s.includes('s3cret'));
});

test('parseDatabaseUrl rejects missing/invalid URLs', () => {
  assert.throws(() => parseDatabaseUrl(''), /missing/);
  assert.throws(() => parseDatabaseUrl('not a url'), /not a valid/);
});

test('reset is refused when ALLOW_DATABASE_RESET is NO (the default)', () => {
  const dump = makeBackup();
  assert.throws(() => assertResetAllowed({
    env: { ALLOW_DATABASE_RESET: 'NO' },
    argv: ['--confirm-reset=realpoliticske_dev', `--backup-verified=${dump}`], databaseUrl: URL_DEV,
  }), /ALLOW_DATABASE_RESET/);
});

test('reset refused without exact confirmation or without a verified backup', () => {
  const dump = makeBackup();
  const env = { ALLOW_DATABASE_RESET: 'YES' };
  assert.throws(() => assertResetAllowed({ env, argv: [`--backup-verified=${dump}`], databaseUrl: URL_DEV }), /--confirm-reset/);
  assert.throws(() => assertResetAllowed({ env, argv: ['--confirm-reset=wrong_dev', `--backup-verified=${dump}`], databaseUrl: URL_DEV }), /--confirm-reset/);
  assert.throws(() => assertResetAllowed({ env, argv: ['--confirm-reset=realpoliticske_dev'], databaseUrl: URL_DEV }), /backup/i);
});

test('reset refused for non-local hosts and prod-like / unsuffixed names', () => {
  const dump = makeBackup(); const env = { ALLOW_DATABASE_RESET: 'YES' };
  const call = (url, db) => assertResetAllowed({ env, argv: [`--confirm-reset=${db}`, `--backup-verified=${dump}`], databaseUrl: url });
  assert.throws(() => call('postgresql://u:p@db.example.com/kfc_dev', 'kfc_dev'), /not local/);
  assert.throws(() => call('postgresql://u:p@localhost/postgres', 'postgres'), /must end in/);
  assert.throws(() => call('postgresql://u:p@localhost/kfc_prod_dev', 'kfc_prod_dev'), /must end in/);
  assert.throws(() => call('postgresql://u:p@localhost/realpoliticske', 'realpoliticske'), /must end in/);
});

test('reset allowed only when every condition holds', () => {
  const dump = makeBackup();
  const t = assertResetAllowed({
    env: { ALLOW_DATABASE_RESET: 'YES' },
    argv: ['--confirm-reset=realpoliticske_dev', `--backup-verified=${dump}`], databaseUrl: URL_DEV,
  });
  assert.equal(t.database, 'realpoliticske_dev');
});

test('backup verification rejects stale, tampered, empty and missing backups', () => {
  assert.equal(checkVerifiedBackup(null).ok, false);
  assert.equal(checkVerifiedBackup('/nonexistent.dump').ok, false);
  assert.match(checkVerifiedBackup(makeBackup({ ageHours: 30 })).reason, /older/);
  assert.match(checkVerifiedBackup(makeBackup({ tamper: true })).reason, /checksum/);
  assert.match(checkVerifiedBackup(makeBackup({ toc: 0 })).reason, /empty/);
  assert.equal(checkVerifiedBackup(makeBackup()).ok, true);
});

test('tests may only target *_test or *_ci databases on localhost', () => {
  assert.doesNotThrow(() => assertSafeTestDatabase('postgresql://u:p@localhost:5432/kfc_ci_test'));
  assert.throws(() => assertSafeTestDatabase(URL_DEV), /_test or _ci/);
  assert.throws(() => assertSafeTestDatabase('postgresql://u:p@prod.example.com/kfc_test'), /non-local/);
});

test('foreign schemas are detected so a reset can abort', async () => {
  const fake = { query: async (_sql, [names]) => ({ rows: names.filter((n) => n === 'qa').map((n) => ({ schema_name: n })) }) };
  assert.deepEqual(await findForeignSchemas(fake), ['qa']);
  assert.deepEqual(FOREIGN_SCHEMAS, ['source', 'raw_ingest', 'finance', 'oversight', 'qa']);
});
