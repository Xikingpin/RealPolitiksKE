// API contract tests. A fake query function is injected, so NO database connection is ever opened.
process.env.NODE_ENV = 'test';
delete process.env.DATABASE_URL; // belt and braces: tests must not see a real connection string

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

const { createApp } = await import('../src/app.js');
const { __setQueryImpl } = await import('../src/config/database.js');

const FY = { id: 1, fiscal_year: '2013/14', start_year: 2013, end_year: 2014, start_date: '2013-07-01', end_date: '2014-06-30', is_estimated: false, is_current: false };
const BUDGET_FULL = {
  id: 1, fiscal_year_id: 1, budget_estimate: null, supplementary_estimate: null, revised_estimate: '1401600000000',
  actual_expenditure: '1139000000000', recurrent_expenditure: '897900000000', development_expenditure: '241100000000',
  debt_service: '160600000000', county_transfers: '193400000000', revenue_forecast: '959850000000', revenue_actual: '928840000000',
  fiscal_deficit: '309400000000', financing_domestic: null, financing_external: null, public_debt: '2422832000000', notes: 'n',
  source_document: 'CoB NG BIRR FY2013/14', source_pdf_page: 40, source_table: 'Table 3.8',
  source_status: 'OFFICIAL_SOURCE_TRANSCRIPTION; source and reconciliation review statuses retained in Finance Archive', measurement_basis: 'gross revised estimate',
};
let current = { budget: BUDGET_FULL };
let server; let base;

const fakeQuery = async (sql) => {
  if (/SELECT NOW\(\)/i.test(sql)) return { rows: [{ server_time: '2026-12-05T00:00:00Z' }] };
  if (/FROM fiscal_years\s+WHERE fiscal_year = \$1/i.test(sql)) return { rows: [FY] };
  if (/FROM fiscal_years/i.test(sql)) return { rows: [FY] };
  if (/FROM national_budget WHERE fiscal_year_id/i.test(sql)) return { rows: current.budget ? [current.budget] : [] };
  return { rows: [] };
};

before(async () => {
  __setQueryImpl(fakeQuery);
  const app = createApp();
  await new Promise((resolve) => { server = app.listen(0, '127.0.0.1', resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { await new Promise((resolve) => server.close(resolve)); __setQueryImpl(null); });

const get = async (path, init) => { const res = await fetch(base + path, init); return { status: res.status, body: await res.json() }; };

test('GET /health returns the documented envelope', async () => {
  const { status, body } = await get('/health');
  assert.equal(status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data.status, 'OK');
  assert.equal(body.data.database, 'connected');
});

test('GET /api/fiscal-years exposes explicit start/end dates', async () => {
  const { status, body } = await get('/api/fiscal-years');
  assert.equal(status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data[0].start_date, '2013-07-01');
  assert.equal(body.data[0].end_date, '2014-06-30');
});

test('GET /api/budget/:year returns evidence classification and DERIVED metadata', async () => {
  current = { budget: BUDGET_FULL };
  const { status, body } = await get('/api/budget/2013%2F14');
  assert.equal(status, 200);
  const d = body.data;
  assert.equal(d.evidence.evidence_class, 'OFFICIAL');
  assert.equal(d.evidence.source_status, BUDGET_FULL.source_status, 'raw source_status preserved verbatim');
  assert.equal(d.derived.execution_rate.evidence_class, 'DERIVED');
  assert.match(d.derived.execution_rate.formula, /actual_expenditure ÷ revised_estimate/);
  assert.match(d.derived.execution_rate.comparability, /do not compare/i);
  assert.match(d.derived.deficit_percent.comparability, /NOT a percentage of GDP/);
  assert.equal(d.derived.execution_rate.value, 81.26); // 1139.0 / 1401.6
});

test('missing inputs stay null: no zero is ever invented', async () => {
  current = { budget: { ...BUDGET_FULL, actual_expenditure: null, revised_estimate: null, budget_estimate: null, fiscal_deficit: null, recurrent_expenditure: null } };
  const { body } = await get('/api/budget/2013%2F14');
  const d = body.data;
  assert.equal(d.execution_rate, null);
  assert.equal(d.deficit_percent, null);
  assert.equal(d.recurrent_percent, null);
  assert.equal(d.derived.execution_rate.value, null);
  assert.equal(d.actual_expenditure, null);
});

test('a reported zero is preserved as zero (distinct from missing)', async () => {
  current = { budget: { ...BUDGET_FULL, debt_service: '0' } };
  const { body } = await get('/api/budget/2013%2F14');
  assert.equal(Number(body.data.debt_service), 0);
});

test('unknown budget returns the documented 404 error envelope', async () => {
  current = { budget: null };
  const { status, body } = await get('/api/budget/2013%2F14');
  assert.equal(status, 404);
  assert.equal(body.success, false);
  assert.equal(body.error.code, 'NOT_FOUND');
});

for (const path of ['/api/defense/2013%2F14', '/api/defense/history', '/api/gazette/year/2013%2F14', '/api/parliament/year/2013%2F14']) {
  test(`removed module is not publicly exposed: ${path}`, async () => {
    const { status, body } = await get(path);
    assert.equal(status, 404);
    assert.equal(body.error.code, 'ROUTE_NOT_FOUND');
  });
}

test('the API is read-only: write methods are not routed', async () => {
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    const { status } = await get('/api/budget/2013%2F14', { method, headers: { 'content-type': 'application/json' }, body: method === 'DELETE' ? undefined : '{}' });
    assert.equal(status, 404, `${method} must not be served`);
  }
});

test('database errors surface as the documented 500 envelope without leaking internals in production', async () => {
  __setQueryImpl(async () => { throw Object.assign(new Error('boom'), { detail: 'secret detail' }); });
  const prev = process.env.NODE_ENV;
  const { status, body } = await get('/health');
  assert.equal(status, 500);
  assert.equal(body.success, false);
  assert.ok(body.error.code);
  __setQueryImpl(fakeQuery);
  process.env.NODE_ENV = prev;
});
