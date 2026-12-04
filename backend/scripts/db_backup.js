// Creates a custom-format pg_dump and VERIFIES it (pg_restore --list + sha256) before reporting success.
// Read-only with respect to the database. Never prints credentials.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';
import { describeTarget, parseDatabaseUrl, sha256File } from '../src/config/dbSafety.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..', 'backups');
const url = process.env.DATABASE_URL;
const target = parseDatabaseUrl(url);
fs.mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const dump = path.join(outDir, `${target.database}_${stamp}.dump`);

console.log(`Backing up ${describeTarget(url)} → ${path.relative(process.cwd(), dump)}`);
const run = spawnSync('pg_dump', ['--format=custom', '--no-owner', `--file=${dump}`, '--dbname', url], { encoding: 'utf8' });
if (run.error?.code === 'ENOENT') { console.error('pg_dump is not installed or not on PATH.'); process.exit(2); }
if (run.status !== 0) { console.error('pg_dump failed:', (run.stderr || '').split('\n').slice(0, 3).join(' ').replace(url, '<url>')); process.exit(1); }

const list = spawnSync('pg_restore', ['--list', dump], { encoding: 'utf8' });
if (list.status !== 0) { console.error('Backup verification failed: pg_restore --list could not read the dump.'); process.exit(1); }
const tocEntries = list.stdout.split('\n').filter((l) => l && !l.startsWith(';')).length;
if (tocEntries < 1) { console.error('Backup verification failed: dump has no entries.'); process.exit(1); }

const meta = { database: target.database, file: path.basename(dump), bytes: fs.statSync(dump).size, sha256: sha256File(dump), tocEntries, verifiedAt: new Date().toISOString() };
fs.writeFileSync(`${dump}.verified.json`, JSON.stringify(meta, null, 2));
console.log('BACKUP VERIFIED', { bytes: meta.bytes, tocEntries, sha256: meta.sha256.slice(0, 16) + '…' });
console.log(`Pass --backup-verified=${path.relative(process.cwd(), dump)} to any destructive command.`);
