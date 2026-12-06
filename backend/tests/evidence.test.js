import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyStatus, EVIDENCE_CLASSES, VERIFICATION_STATUSES, derivedEvidence } from '../src/domain/evidence.js';

test('controlled vocabularies match the approved decision A2', () => {
  assert.deepEqual([...EVIDENCE_CLASSES], ['OFFICIAL', 'DERIVED', 'OFFICIAL_ESTIMATE', 'MODELLED', 'DEMO']);
  assert.deepEqual([...VERIFICATION_STATUSES], ['PENDING_REVIEW', 'SOURCE_CHECKED', 'CROSS_CHECKED', 'DISPUTED', 'SUPERSEDED']);
});

// Every distinct status string actually present in the loaded bundle / seed, with the expected mapping.
const OBSERVED = [
  // [raw status, expected evidence class, expected verification status]
  ['OFFICIAL_SOURCE_TRANSCRIPTION; source and reconciliation review statuses retained in Finance Archive', 'OFFICIAL', null],
  ['OFFICIAL_SOURCE_TRANSCRIPTION; county narrative values marked source-status as supplied and incomplete fields remain NULL', 'OFFICIAL', null],
  ['official_source_unreviewed_extraction', 'OFFICIAL', 'PENDING_REVIEW'],
  ['official_source_unreviewed_transcription', 'OFFICIAL', 'PENDING_REVIEW'],
  ['OFFICIAL_PUBLISHED', 'OFFICIAL', null],
  ['OFFICIAL_PUBLISHED_PROVISIONAL', 'OFFICIAL', null],
  ['OFFICIAL_PROJECTION', 'OFFICIAL_ESTIMATE', null],
  ['STAGED_TRANSCRIPTION; VISUAL_TRANSCRIPTION_STAGING_REQUIRES_INDEPENDENT_SECOND_REVIEW; profile supplement is manual source transcription and awaits independent review', null, 'PENDING_REVIEW'],
  ['arithmetic_check_passed_still_requires_source_review', null, 'PENDING_REVIEW'],
  ['staging_requires_source_and_rollup_review', null, 'PENDING_REVIEW'],
  ['staging_needs_visual_review', null, 'PENDING_REVIEW'],
  ['manual_review_required', null, 'PENDING_REVIEW'],
  ['REVIEW', null, 'PENDING_REVIEW'],
  ['TEXT_TRANSCRIPTION_STAGING_PENDING_VISUAL_VERIFICATION_AGAIN', null, 'PENDING_REVIEW'],
  // Statuses that carry NO class/verification information: must remain unmapped (never guessed).
  ['published_historical_value', null, null],
  ['as_published', null, null],
  ['source_as_supplied', null, null],
  ['provisional', null, null],
  ['PASS', null, null],
  ['PASS_ROUNDED_PCT', null, null],
  ['DOWNLOADED_DATASET; SECONDARY_ATTRIBUTED_SOURCE', null, null],
  ['OVERSIGHT_REPORT_MONEY_MENTION_NOT_UNIQUE_TRANSACTION', null, null],
  ['rounding/definition check', null, null],
];

for (const [raw, evidence, verification] of OBSERVED) {
  test(`maps observed status: ${raw.slice(0, 60)}`, () => {
    const r = classifyStatus(raw);
    assert.equal(r.evidence_class, evidence);
    assert.equal(r.verification_status, verification);
    assert.equal(r.source_status, raw, 'raw source_status must be preserved verbatim');
    assert.equal(r.mapped.evidence_class, evidence !== null);
    assert.equal(r.mapped.verification_status, verification !== null);
  });
}

test('empty / null statuses are unmapped, not defaulted', () => {
  for (const raw of [null, undefined, '', '   ']) {
    const r = classifyStatus(raw);
    assert.equal(r.evidence_class, null);
    assert.equal(r.verification_status, null);
  }
});

test('evidence class and verification status are independent axes', () => {
  const r = classifyStatus('official_source_unreviewed_extraction');
  assert.equal(r.evidence_class, 'OFFICIAL');
  assert.equal(r.verification_status, 'PENDING_REVIEW');
});

test('a passed QA/arithmetic check is NOT treated as source verification', () => {
  const r = classifyStatus('PASS');
  assert.equal(r.verification_status, null);
  assert.notEqual(classifyStatus('arithmetic_check_passed_still_requires_source_review').verification_status, 'SOURCE_CHECKED');
});

test('SUPERSEDED / DISPUTED / CROSS_CHECKED / SOURCE_CHECKED are only assigned when stated explicitly', () => {
  assert.equal(classifyStatus('superseded by revised estimate').verification_status, 'SUPERSEDED');
  assert.equal(classifyStatus('disputed: see FIN-004').verification_status, 'DISPUTED');
  assert.equal(classifyStatus('cross_checked against CoB Table 4').verification_status, 'CROSS_CHECKED');
  assert.equal(classifyStatus('source_checked').verification_status, 'SOURCE_CHECKED');
});

test('derived values are labelled DERIVED and keep their formula and inputs', () => {
  const d = derivedEvidence('a ÷ b × 100', { a: 1, b: null });
  assert.equal(d.evidence_class, 'DERIVED');
  assert.equal(d.formula, 'a ÷ b × 100');
  assert.deepEqual(d.inputs, { a: 1, b: null });
  assert.equal(classifyStatus('derived_overall_absorption_pct').evidence_class, 'DERIVED');
});
