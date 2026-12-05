import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scaleDecimal, kesMillionToKes, parseKes, parseNumber } from '../src/domain/decimal.js';
import { datasetRows } from './helpers/realData.js';

test('scaleDecimal is exact where floating-point multiplication is not', () => {
  assert.equal(kesMillionToKes('591.9'), 591900000);
  assert.equal(kesMillionToKes('3387.0'), 3387000000);
  assert.equal(kesMillionToKes('0.1'), 100000);
  assert.equal(kesMillionToKes('1.005'), 1005000);
  assert.equal(kesMillionToKes('-12.5'), -12500000);
  assert.equal(scaleDecimal('0.3', 6), 300000);
});

test('blank, whitespace and non-numeric strings are MISSING (null), never zero', () => {
  for (const v of ['', '   ', null, undefined, 'abc', '1,2,x', '-', 'N/A']) {
    assert.equal(kesMillionToKes(v), null, `kesMillionToKes(${JSON.stringify(v)})`);
    assert.equal(parseKes(v), null);
    assert.equal(parseNumber(v), null);
  }
});

test('a reported zero is zero', () => {
  assert.equal(kesMillionToKes('0'), 0);
  assert.equal(parseKes('0'), 0);
  assert.equal(parseKes('0.00'), 0);
});

test('thousands separators are handled', () => {
  assert.equal(parseKes('1,290,632,088'), 1290632088);
});

test('every real Table 4 amount converts exactly (cross-checked with BigInt arithmetic)', () => {
  const rows = datasetRows('FY2013_14_CoB_County_Budget_And_Expenditure_By_County_Table_4_STAGING.csv');
  const cols = ['county_total_budget_kes_million', 'county_assembly_budget_kes_million', 'county_executive_budget_kes_million', 'county_executive_total_expenditure_kes_million'];
  let checked = 0;
  for (const r of rows) for (const c of cols) {
    const s = r[c].trim(); if (!s) continue;
    const [i, f = ''] = s.split('.');
    const exact = BigInt(i + f.padEnd(6, '0').slice(0, 6)) * (f.length > 6 ? 1n : 1n);
    assert.equal(BigInt(kesMillionToKes(s)), exact, `${r.county_name_as_reported} ${c}=${s}`);
    checked += 1;
  }
  assert.ok(checked > 150, `expected to check many values, checked ${checked}`);
});
