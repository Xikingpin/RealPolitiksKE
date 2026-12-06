// Evidence classification (approved decision A2).
//
// Two INDEPENDENT axes:
//   evidence class      – what kind of number is this?
//   verification status – how far has it been checked?
//
// Existing `source_status` strings are preserved verbatim in the database. This module maps them
// at read time using EXPLICIT, documented rules (see docs/data-governance/EVIDENCE_CLASSIFICATION.md).
// Anything not covered by a rule stays UNMAPPED (null). Classifications are never guessed.

export const EVIDENCE_CLASSES = Object.freeze(['OFFICIAL', 'DERIVED', 'OFFICIAL_ESTIMATE', 'MODELLED', 'DEMO']);
export const VERIFICATION_STATUSES = Object.freeze(['PENDING_REVIEW', 'SOURCE_CHECKED', 'CROSS_CHECKED', 'DISPUTED', 'SUPERSEDED']);

// Evidence-class rules: matched against each ';'-separated segment, case-insensitively, by EXACT equality
// (or the single explicit word-boundary rule for derived values).
export const EVIDENCE_RULES = Object.freeze([
  { id: 'E1', segment: 'official_published', class: 'OFFICIAL', why: 'Status literally states an officially published value.' },
  { id: 'E2', segment: 'official_published_provisional', class: 'OFFICIAL', why: 'Officially published (provisional): provisional is a revision state, not a different evidence class.' },
  { id: 'E3', segment: 'official_source_transcription', class: 'OFFICIAL', why: 'Transcription of an official source document.' },
  { id: 'E4', segment: 'official_source_unreviewed_extraction', class: 'OFFICIAL', why: 'Extraction from an official source; review state is a separate axis.' },
  { id: 'E5', segment: 'official_source_unreviewed_transcription', class: 'OFFICIAL', why: 'Transcription from an official source; review state is a separate axis.' },
  { id: 'E6', segment: 'official_projection', class: 'OFFICIAL_ESTIMATE', why: 'Official projection (not a count) = official estimate.' },
  { id: 'E7', pattern: /(?:^|[^a-z])derived(?:[^a-z]|$)/i, class: 'DERIVED', why: 'Status states the value is derived/calculated by the platform.' },
  { id: 'E8', segment: 'modelled', class: 'MODELLED', why: 'Explicitly modelled.' },
  { id: 'E9', segment: 'demo', class: 'DEMO', why: 'Explicit demonstration data.' },
]);

// Verification rules, evaluated in priority order against the WHOLE raw status.
export const VERIFICATION_RULES = Object.freeze([
  { id: 'V1', pattern: /\bsuperseded\b/i, status: 'SUPERSEDED', why: 'Explicitly superseded.' },
  { id: 'V2', pattern: /\bdisputed\b/i, status: 'DISPUTED', why: 'Explicitly disputed.' },
  { id: 'V3', pattern: /\bcross[_ ]checked\b/i, status: 'CROSS_CHECKED', why: 'Explicitly cross-checked.' },
  { id: 'V4', pattern: /\bsource[_ ]checked\b/i, status: 'SOURCE_CHECKED', why: 'Explicitly checked against the source.' },
  {
    id: 'V5',
    pattern: /unreviewed|requires?[_ ]|pending|staging|staged|awaits?|needs[_ ]visual[_ ]review|manual[_ ]review[_ ]required|not[_ ]visually[_ ]verified|^review$/i,
    status: 'PENDING_REVIEW',
    why: 'Status states that review is outstanding. NB: a passed arithmetic/QA check alone is NOT source verification.',
  },
]);

const clean = (raw) => (raw == null ? '' : String(raw).trim());

export function classifyEvidence(rawStatus) {
  const raw = clean(rawStatus);
  if (!raw) return { evidence_class: null, rule: null, conflict: false };
  const hits = [];
  for (const seg of raw.split(';').map((s) => s.trim()).filter(Boolean)) {
    for (const rule of EVIDENCE_RULES) {
      const match = rule.segment ? seg.toLowerCase() === rule.segment : rule.pattern.test(seg);
      if (match) hits.push(rule);
    }
  }
  const classes = [...new Set(hits.map((h) => h.class))];
  if (classes.length === 1) return { evidence_class: classes[0], rule: hits[0].id, conflict: false };
  if (classes.length > 1) return { evidence_class: null, rule: null, conflict: true };
  return { evidence_class: null, rule: null, conflict: false };
}

export function classifyVerification(rawStatus) {
  const raw = clean(rawStatus);
  if (!raw) return { verification_status: null, rule: null };
  for (const rule of VERIFICATION_RULES) {
    if (rule.pattern.test(raw)) return { verification_status: rule.status, rule: rule.id };
  }
  return { verification_status: null, rule: null };
}

/** Public entry point. `source_status` is always echoed back unchanged. */
export function classifyStatus(rawStatus) {
  const e = classifyEvidence(rawStatus);
  const v = classifyVerification(rawStatus);
  return {
    source_status: rawStatus ?? null,
    evidence_class: e.evidence_class,
    verification_status: v.verification_status,
    mapped: { evidence_class: e.evidence_class !== null, verification_status: v.verification_status !== null },
    rules: [e.rule, v.rule].filter(Boolean),
    ...(e.conflict ? { conflict: 'Multiple evidence classes matched; left unmapped.' } : {}),
  };
}

/** Evidence descriptor for a value the platform itself calculated. */
export function derivedEvidence(formula, inputs) {
  return {
    evidence_class: 'DERIVED',
    verification_status: 'PENDING_REVIEW', // calculations inherit the least-reviewed input until cross-checked
    formula,
    inputs,
  };
}
