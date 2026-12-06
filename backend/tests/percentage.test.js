import { test } from 'node:test';
import assert from 'node:assert/strict';
import { percentage } from '../src/services/budgetService.js';

test('percentage: null/undefined inputs give null, never 0', () => {
  assert.equal(percentage(null, 100), null);
  assert.equal(percentage(50, null), null);
  assert.equal(percentage(undefined, undefined), null);
});

test('percentage: zero or negative denominator gives null (no divide-by-zero, no 0%)', () => {
  assert.equal(percentage(10, 0), null);
  assert.equal(percentage(10, -5), null);
});

test('percentage: a genuine zero numerator is 0, distinct from missing', () => {
  assert.equal(percentage(0, 100), 0);
  assert.equal(percentage('0', '100'), 0);
});

test('percentage: rounds to 2 decimals and accepts numeric strings (NUMERIC columns arrive as strings)', () => {
  assert.equal(percentage('1139000000000', '1401600000000'), 81.26);
  assert.equal(percentage(1, 3), 33.33);
});

test('percentage: non-numeric input gives null', () => {
  assert.equal(percentage('abc', 10), null);
  assert.equal(percentage(10, 'abc'), null);
  assert.equal(percentage(NaN, 10), null);
});
