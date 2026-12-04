// Database safety guards. Pure functions (no DB access) so they can be unit-tested.
// Policy (approved decision A1): never reset, drop or overwrite an existing database
// without explicit authorisation; ALLOW_DATABASE_RESET must normally be NO; backups
// must be verified before any destructive operation.
import fs from 'node:fs';
import crypto from 'node:crypto';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
const FORBIDDEN_NAME = /(^postgres$|^template\d*$|prod|production|live|staging)/i;
// Schemas that are NOT created by this repository's migrations. A reset must never drop them.
export const FOREIGN_SCHEMAS = ['source', 'raw_ingest', 'finance', 'oversight', 'qa'];
export const BACKUP_MAX_AGE_HOURS = 24;

export function parseDatabaseUrl(url) {
  if (!url) throw new Error('DATABASE_URL is missing.');
  let u;
  try { u = new URL(url); } catch { throw new Error('DATABASE_URL is not a valid URL.'); }
  return {
    host: u.hostname,
    port: u.port || '5432',
    database: decodeURIComponent(u.pathname.replace(/^\//, '')),
    user: decodeURIComponent(u.username || ''),
  };
}

/** Human-readable target description. Never includes the password. */
export function describeTarget(url) {
  const t = parseDatabaseUrl(url);
  return `${t.user || '?'}@${t.host}:${t.port}/${t.database}`;
}

function argValue(argv, name) {
  const hit = argv.find((a) => a.startsWith(`${name}=`));
  return hit ? hit.slice(name.length + 1) : null;
}

export function sha256File(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/** A backup is "verified" only if db_backup.js wrote a sidecar that still matches the dump. */
export function checkVerifiedBackup(dumpPath, { now = Date.now() } = {}) {
  if (!dumpPath) return { ok: false, reason: 'No --backup-verified=<dump file> supplied.' };
  if (!fs.existsSync(dumpPath)) return { ok: false, reason: `Backup file not found: ${dumpPath}` };
  const sidecarPath = `${dumpPath}.verified.json`;
  if (!fs.existsSync(sidecarPath)) return { ok: false, reason: 'Backup has no .verified.json sidecar. Run `npm run db:backup`.' };
  let meta;
  try { meta = JSON.parse(fs.readFileSync(sidecarPath, 'utf8')); } catch { return { ok: false, reason: 'Backup sidecar is unreadable.' }; }
  if (!meta.tocEntries || meta.tocEntries < 1) return { ok: false, reason: 'Backup table of contents is empty.' };
  if (meta.sha256 !== sha256File(dumpPath)) return { ok: false, reason: 'Backup checksum no longer matches the sidecar.' };
  const ageH = (now - Date.parse(meta.verifiedAt)) / 36e5;
  if (!(ageH >= 0) || ageH > BACKUP_MAX_AGE_HOURS) return { ok: false, reason: `Backup is older than ${BACKUP_MAX_AGE_HOURS}h.` };
  return { ok: true, meta };
}

/**
 * Every condition must hold before the destructive rebuild may run.
 * Returns the parsed target; throws with a precise reason otherwise.
 */
export function assertResetAllowed({ env, argv, databaseUrl }) {
  const target = parseDatabaseUrl(databaseUrl);
  if (env.ALLOW_DATABASE_RESET !== 'YES') {
    throw new Error('Reset refused: ALLOW_DATABASE_RESET is not YES (the safe default is NO).');
  }
  if (!LOCAL_HOSTS.has(target.host)) throw new Error(`Reset refused: host '${target.host}' is not local.`);
  if (FORBIDDEN_NAME.test(target.database) || !/_(dev|test|ci|scratch)$/.test(target.database)) {
    throw new Error(`Reset refused: database '${target.database}' must end in _dev, _test, _ci or _scratch and must not look like prod/live/postgres.`);
  }
  if (argValue(argv, '--confirm-reset') !== target.database) {
    throw new Error(`Reset refused: pass --confirm-reset=${target.database} to confirm the exact target.`);
  }
  const backup = checkVerifiedBackup(argValue(argv, '--backup-verified'));
  if (!backup.ok) throw new Error(`Reset refused: ${backup.reason}`);
  return target;
}

/** Tests may only run against a database explicitly named for testing. */
export function assertSafeTestDatabase(databaseUrl) {
  const t = parseDatabaseUrl(databaseUrl);
  if (!LOCAL_HOSTS.has(t.host)) throw new Error(`Tests refuse non-local host '${t.host}'.`);
  if (FORBIDDEN_NAME.test(t.database) || !/_(test|ci)$/.test(t.database)) {
    throw new Error(`Tests refuse database '${t.database}': name must end in _test or _ci.`);
  }
  return t;
}

/** Returns the foreign schemas that exist in the target (a reset must abort if any are present). */
export async function findForeignSchemas(client) {
  const { rows } = await client.query(
    'SELECT schema_name FROM information_schema.schemata WHERE schema_name = ANY($1::text[]) ORDER BY 1',
    [FOREIGN_SCHEMAS],
  );
  return rows.map((r) => r.schema_name);
}
