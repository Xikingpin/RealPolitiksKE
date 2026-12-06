process.env.NODE_ENV = 'test';
delete process.env.DATABASE_URL;
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { COUNTIES, FY, archiveRows, fy14Snapshot, sourceRegister } from './helpers/realData.js';

const { createApp } = await import('../src/app.js');
const { __setQueryImpl } = await import('../src/config/database.js');

const fakeQuery = async (sql, params = []) => {
  if (/FROM counties WHERE county_code/i.test(sql)) return { rows: COUNTIES.filter((c) => c.county_code === params[0]) };
  if (/FROM fiscal_years/i.test(sql) && /WHERE fiscal_year = \$1/i.test(sql)) return { rows: FY[params[0]] ? [FY[params[0]]] : [] };
  if (/FROM finance_archive_rows/i.test(sql)) return { rows: archiveRows(params[1]) };
  if (/FROM county_finance_snapshots/i.test(sql)) {
    const c = COUNTIES.find((x) => x.county_code === params[0]);
    const s = c && params[1] === FY['2014/15'].id ? fy14Snapshot(c.county_name) : null;
    return { rows: s ? [s] : [] };
  }
  if (/FROM finance_archive_sources/i.test(sql)) return { rows: sourceRegister.filter((r) => params[0].includes(r.local_filename)) };
  return { rows: [] };
};

let server; let base;
before(async () => { __setQueryImpl(fakeQuery); await new Promise((r) => { server = createApp().listen(0, '127.0.0.1', r); }); base = `http://127.0.0.1:${server.address().port}`; });
after(async () => { await new Promise((r) => server.close(r)); __setQueryImpl(null); });
const get = async (p, init) => { const res = await fetch(base + p, init); return { status: res.status, body: await res.json() }; };

test('GET /api/county-budget/:code/:fy returns the drill-down for FY2013/14', async () => {
  const { status, body } = await get('/api/county-budget/018/2013%2F14'); // Nyandarua
  assert.equal(status, 200);
  assert.equal(body.success, true);
  const d = body.data;
  assert.equal(d.county.name, 'Nyandarua');
  assert.equal(d.availability, 'available');
  assert.deepEqual(d.sections.map((s) => s.id), ['budget', 'expenditure', 'economic', 'operations']);
  assert.equal(d.sections[0].nodes[0].amount, 3387000000);
  assert.deepEqual(d.period, { start: '2013-07-01', end: '2014-06-30' });
  assert.equal(d.data_status, 'HISTORICAL_RECORD_NOT_CURRENT_STATISTICS');
  assert.ok(d.sources[0].sha256);
});

test('short county codes are accepted and zero-padded', async () => {
  const { status, body } = await get('/api/county-budget/18/2013%2F14');
  assert.equal(status, 200);
  assert.equal(body.data.county.code, '018');
});

test('FY2014/15 returns only reported values, with missing fields as null', async () => {
  const { status, body } = await get('/api/county-budget/018/2014%2F15');
  assert.equal(status, 200);
  const nodes = body.data.sections.flatMap((s) => s.nodes.flatMap((n) => [n, ...n.children]));
  assert.equal(nodes.find((n) => n.id === 'fy14.budget_total_kes').amount, 4450000000);
  assert.equal(nodes.find((n) => n.id === 'fy14.budget_recurrent_kes').amount, null);
  assert.equal(body.data.classification_availability.economic, 'not_available');
});

test('validation and not-found errors use the documented envelope', async () => {
  for (const [path, status, code] of [
    ['/api/county-budget/abc/2013%2F14', 400, 'INVALID_PARAMETERS'],
    ['/api/county-budget/018/2013', 400, 'INVALID_PARAMETERS'],
    ['/api/county-budget/999/2013%2F14', 404, 'COUNTY_NOT_FOUND'],
    ['/api/county-budget/018/2023%2F24', 404, 'FISCAL_YEAR_NOT_FOUND'],
  ]) {
    const r = await get(path);
    assert.equal(r.status, status, path);
    assert.equal(r.body.success, false);
    assert.equal(r.body.error.code, code);
  }
});

test('the endpoint is read-only', async () => {
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    const r = await get('/api/county-budget/018/2013%2F14', { method });
    assert.equal(r.status, 404, method);
  }
});
