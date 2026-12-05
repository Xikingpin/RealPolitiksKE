// County budget drill-down tested against the REAL FY2013/14 and FY2014/15 source rows for all 47 counties.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCountyBudgetView, FY13_FILES } from '../src/domain/countyBudget.js';
import { COUNTIES, FY, archiveRows, fy14Snapshot, datasetRows, sourceRegister } from './helpers/realData.js';

const ARCHIVE = Object.fromEntries(Object.entries(FY13_FILES).map(([k, f]) => [k, archiveRows(f)]));
const view13 = (county) => buildCountyBudgetView({ county, fiscalYear: '2013/14', fiscalYearRecord: FY['2013/14'], archive: ARCHIVE, snapshot: null, sourceRegister });
const view14 = (county) => buildCountyBudgetView({ county, fiscalYear: '2014/15', fiscalYearRecord: FY['2014/15'], archive: {}, snapshot: fy14Snapshot(county.county_name), sourceRegister });
const NYANDARUA = COUNTIES.find((c) => c.county_name === 'Nyandarua');
const walk = (nodes, fn) => { for (const n of nodes) { fn(n); walk(n.children ?? [], fn); } };
const allNodes = (v) => { const out = []; for (const s of v.sections) walk(s.nodes, (n) => out.push(n)); return out; };
const find = (v, id) => allNodes(v).find((n) => n.id === id);

test('all 47 counties resolve in every FY2013/14 source table (names, aliases, no ambiguity)', () => {
  assert.equal(COUNTIES.length, 47);
  for (const c of COUNTIES) {
    const v = view13(c);
    assert.equal(v.availability, 'available', c.county_name);
    assert.deepEqual(v.notes, [], `${c.county_name}: ${v.notes.join('; ')}`);
    assert.ok(v.checks.some((k) => k.id === 'table1_vs_table4'), `${c.county_name} reconciliation`);
  }
});

test('Nyandarua FY2013/14: budget → expenditure → economic classification values match the source rows exactly', () => {
  const v = view13(NYANDARUA);
  assert.equal(find(v, 'budget.total').amount, 3387000000);
  assert.equal(find(v, 'budget.assembly').amount, 591900000);
  assert.equal(find(v, 'budget.executive').amount, 2795100000);
  assert.equal(find(v, 'exp.executive.recurrent').amount, 1842300000);
  assert.equal(find(v, 'exp.executive.development').amount, 548900000);
  assert.equal(find(v, 'exp.assembly.mca_loans').amount, 131000000);
  assert.equal(find(v, 'exp.total').amount, 2889800000);
  assert.equal(find(v, 'econ.personnel').amount, 1290632088);
  assert.equal(find(v, 'econ.om').amount, 1029272345);
  assert.equal(find(v, 'econ.development').amount, 569860854);
  assert.equal(find(v, 'econ.total').amount, 2889765287);
  assert.equal(find(v, 'econ.total').arithmetic_check, 'PASS');
  assert.equal(find(v, 'om.travel').amount, 153000000);
  assert.equal(find(v, 'om.mca_sitting_allowance.count').amount, 42);
});

test('a blank source cell is MISSING with a reason, never zero (Nyandarua debt repayment/pending bills)', () => {
  const n = find(view13(NYANDARUA), 'econ.debt_pending');
  assert.equal(n.amount, null);
  assert.equal(n.state, 'missing');
  assert.match(n.missing_reason, /Not stated in the loaded source data/);
});

test('across all counties: amount === null exactly when state === "missing"; missing cells equal the blank CSV cells', () => {
  const t1 = datasetRows(FY13_FILES.table1);
  const blanks = t1.filter((r) => r.debt_repayment_pending_bills_kes.trim() === '').length;
  let nullDebt = 0;
  for (const c of COUNTIES) {
    const v = view13(c);
    for (const n of allNodes(v)) assert.equal(n.amount === null, n.state === 'missing', `${c.county_name} ${n.id}`);
    if (find(v, 'econ.debt_pending').amount === null) nullDebt += 1;
  }
  assert.equal(nullDebt, blanks, 'number of missing debt/pending-bills nodes must equal number of blank source cells');
  assert.ok(blanks > 0, 'fixture sanity: the real data does contain blanks');
});

test('derived values say so: DERIVED class, formula and inputs; reported values carry no invented class', () => {
  const v = view13(NYANDARUA);
  const total = find(v, 'exp.total');
  assert.equal(total.derived, true);
  assert.equal(total.evidence.evidence_class, 'DERIVED');
  assert.match(total.formula, /assembly_total_expenditure \+ county_executive_total_expenditure/);
  assert.equal(total.evidence.inputs.county_assembly_total_expenditure, 498600000);
  const abs = find(v, 'exp.absorption');
  assert.equal(abs.evidence.evidence_class, 'DERIVED');
  assert.ok(Math.abs(abs.amount - 85.32) < 0.01);
  assert.match(abs.comparability, /Do not compare across years/);
  const reported = find(v, 'budget.total');
  assert.equal(reported.derived, false);
  assert.equal(reported.evidence.evidence_class, null, 'unmapped until the product owner decides');
  assert.equal(reported.evidence.verification_status, 'PENDING_REVIEW', 'preserves pending-review status');
  assert.match(reported.evidence.source_status, /^staging_source_transcribed_derived_fields_not_independently_reviewed$/, 'raw status preserved verbatim');
});

test('every node cites its source: document, pages, table, dataset file and row number', () => {
  const v = view13(NYANDARUA);
  const b = find(v, 'budget.total').source;
  assert.equal(b.document, 'cbirr-annual-2013-2014-1.pdf');
  assert.equal(String(b.pdf_page), '45');
  assert.equal(String(b.printed_page), '28');
  assert.match(b.table, /Table 4/);
  assert.equal(b.dataset_file, 'FY2013_14_CoB_County_Budget_And_Expenditure_By_County_Table_4_STAGING.csv');
  assert.ok(Number.isInteger(b.row_number));
  for (const n of allNodes(v)) { assert.ok(n.source?.document && n.source?.dataset_file, `${n.id} lacks a source reference`); }
  assert.ok(v.sources.length >= 1 && v.sources[0].file === 'cbirr-annual-2013-2014-1.pdf');
  assert.ok(v.sources[0].sha256, 'source register supplies the document hash');
});

test('Table 1 vs Table 4 reconciliation is reported neutrally, with the recorded status and a derived difference', () => {
  const rc = view13(NYANDARUA).checks.find((c) => c.id === 'table1_vs_table4');
  assert.equal(rc.table1_total_kes, 2889765287);
  assert.equal(rc.difference_kes, 34713);
  assert.equal(rc.recorded_status, 'WITHIN_0_1_MILLION');
  assert.equal(rc.evidence.evidence_class, 'DERIVED');
  const text = JSON.stringify(rc).toLowerCase();
  for (const banned of ['suspicious', 'fraud', 'irregular', 'misappropriat', 'anomal', 'risk']) assert.ok(!text.includes(banned), banned);
});

test('no judgemental vocabulary anywhere in any county view', () => {
  for (const c of COUNTIES) {
    const text = JSON.stringify(view13(c)).toLowerCase();
    for (const banned of ['suspicious', 'fraud', 'misappropriat', 'swallow', 'riskscore', 'risk_score', 'corrupt']) assert.ok(!text.includes(banned), `${c.county_name}: ${banned}`);
  }
});

test('programme classifications are explicitly not available (never invented); economic is available for FY2013/14', () => {
  const v = view13(NYANDARUA);
  assert.equal(v.classification_availability.economic, 'available');
  assert.equal(v.classification_availability.programme, 'not_available');
  assert.match(v.classification_availability.note, /not estimated/);
});

test('FY2014/15: only what the source reports; missing categories stay missing; economic classification declared unavailable', () => {
  const v = view14(NYANDARUA);
  assert.equal(find(v, 'fy14.budget_total_kes').amount, 4450000000);
  assert.equal(find(v, 'fy14.budget_recurrent_kes').amount, null);
  assert.equal(find(v, 'fy14.budget_recurrent_kes').state, 'missing');
  assert.equal(find(v, 'fy14.total_county_expenditure_kes').amount, null);
  assert.equal(find(v, 'fy14.own_source_revenue_actual_kes').amount, 240629472);
  assert.deepEqual(find(v, 'fy14.own_source_revenue_actual_kes').children.map((q) => q.amount), [26862669, 25013247, 100705132, 88048424]);
  assert.equal(v.classification_availability.economic, 'not_available');
  assert.equal(v.classification_availability.programme, 'not_available');
  for (const n of allNodes(v)) assert.ok(n.id.startsWith('fy14.'), `unexpected node ${n.id}`);
});

test('FY2014/15 across all counties: node null ⇔ missing; counts of missing equal blanks in the source', () => {
  const narrative = datasetRows('county_financial_performance_narrative_47_counties.csv');
  const blankBudgets = narrative.filter((r) => r.approved_budget_reported_kes.trim() === '').length;
  let missing = 0;
  for (const c of COUNTIES) {
    const v = view14(c);
    for (const n of allNodes(v)) assert.equal(n.amount === null, n.state === 'missing');
    if (find(v, 'fy14.budget_total_kes').amount === null) missing += 1;
  }
  assert.equal(missing, blankBudgets);
});

test('years without loaded data are declared not_loaded, not blank or zero', () => {
  const v = buildCountyBudgetView({ county: NYANDARUA, fiscalYear: '2023/24', fiscalYearRecord: null, archive: {}, snapshot: null });
  assert.equal(v.availability, 'not_loaded');
  assert.deepEqual(v.sections, []);
  assert.match(v.notes[0], /Loaded years: 2013\/14, 2014\/15/);
});

test('historical data is labelled as such and review status is stated', () => {
  const v = view13(NYANDARUA);
  assert.equal(v.data_status, 'HISTORICAL_RECORD_NOT_CURRENT_STATISTICS');
  assert.match(v.review_notice, /await independent review/);
  assert.deepEqual(v.period, { start: '2013-07-01', end: '2014-06-30' });
});
