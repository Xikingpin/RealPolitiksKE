// County budget drill-down view model. PURE: takes rows already read from the database.
// Principles: never invent a category, amount or revenue source; blank source cells are `missing` (null),
// never 0; every node carries its source reference and evidence; derived values say they are derived.
import { kesMillionToKes, parseKes, parseNumber } from './decimal.js';
import { findCountyRow } from './countyNames.js';
import { classifyEvidence, classifyVerification, derivedEvidence } from './evidence.js';

export const FY13_FILES = Object.freeze({
  table4: 'FY2013_14_CoB_County_Budget_And_Expenditure_By_County_Table_4_STAGING.csv',
  table1: 'FY2013_14_CoB_County_Expenditure_By_Economic_Classification_Table_1_STAGING.csv',
  table3: 'FY2013_14_CoB_County_Operations_And_Maintenance_Detail_Table_3_STAGING.csv',
  reconciliation: 'FY2013_14_CoB_County_Table1_vs_Table4_Reconciliation_STAGING.csv',
});
const NAME_FIELDS = { table4: ['county_name_as_reported'], table1: ['county_name_normalized', 'county_name_as_reported'], table3: ['county_name'], reconciliation: ['county'] };

export const NOT_REPORTED = 'Not stated in the loaded source data for this county and year.';

const stateOf = (v) => (v === null || v === undefined ? 'missing' : v === 0 ? 'zero' : 'value');

function reportedEvidence(rawStatus) {
  const v = classifyVerification(rawStatus);
  return {
    source_status: rawStatus ?? null,
    evidence_class: null, // not assigned: pending product-owner decision (docs/data-governance/EVIDENCE_CLASSIFICATION.md)
    verification_status: v.verification_status,
    mapped: { evidence_class: false, verification_status: v.verification_status !== null },
  };
}
function derivedNodeEvidence(formula, inputs, rawStatus) {
  const v = classifyVerification(rawStatus);
  return { ...derivedEvidence(formula, inputs), source_status: rawStatus ?? null, verification_status: v.verification_status ?? 'PENDING_REVIEW' };
}

function sourceRef(ctx, extra = {}) {
  return {
    document: ctx.row.source_document ?? ctx.row.record_data.source_document ?? null,
    pdf_page: ctx.row.record_data.pdf_page ?? ctx.row.record_data.pdf_pages ?? ctx.row.source_page ?? null,
    printed_page: ctx.row.record_data.printed_page ?? ctx.row.record_data.printed_pages ?? null,
    table: ctx.tableLabel,
    dataset_file: ctx.file,
    dataset_key: ctx.row.dataset_key ?? null,
    row_number: ctx.row.row_number ?? null,
    excerpt: ctx.row.record_data.source_excerpt ?? ctx.row.record_data.source_primary_line ?? null,
    ...extra,
  };
}

function leaf(id, label, amount, unit, ctx, extra = {}) {
  return { id, label, amount, unit, state: stateOf(amount), derived: false, evidence: reportedEvidence(ctx.row.record_data.review_status ?? ctx.row.review_status), source: sourceRef(ctx), children: [], ...extra };
}
function derivedLeaf(id, label, amount, unit, ctx, formula, inputs, rawDerivedStatus, extra = {}) {
  const e = derivedNodeEvidence(formula, inputs, ctx.row.record_data.review_status ?? ctx.row.review_status);
  const cls = classifyEvidence(rawDerivedStatus).evidence_class;
  return { id, label, amount, unit, state: stateOf(amount), derived: true, formula, evidence: { ...e, evidence_class: cls ?? 'DERIVED' }, source: sourceRef(ctx), children: [], ...extra };
}
const branch = (id, label, amount, unit, ctx, children, extra = {}) => ({ ...leaf(id, label, amount, unit, ctx), children, ...extra });

function neutralDifference(label, a, b) {
  if (a === null || b === null) return null;
  return a - b;
}

export function buildFy2013Tree(county, archive) {
  const notes = [];
  const sources = new Map();
  const ctxFor = (key, tableLabel) => {
    const found = findCountyRow(archive[key] ?? [], county.county_name, NAME_FIELDS[key]);
    if (!found.row) { notes.push(found.ambiguous ? `${FY13_FILES[key]}: multiple rows matched this county; not displayed.` : `${FY13_FILES[key]}: no row for this county.`); return null; }
    const ctx = { row: found.row, file: FY13_FILES[key], tableLabel };
    if (ctx.row.record_data.source_document) sources.set(ctx.row.record_data.source_document, true);
    return ctx;
  };
  const t4 = ctxFor('table4', 'CoB County BIRR Table 4 – Budget and expenditure');
  const t1 = ctxFor('table1', 'CoB County BIRR Table 1 – Expenditure by economic classification');
  const t3 = ctxFor('table3', 'CoB County BIRR Table 3 – Operations and maintenance');
  const rc = ctxFor('reconciliation', 'Table 1 vs Table 4 reconciliation (staging QA)');

  const sections = [];
  const checks = [];

  if (t4) {
    const d = t4.row.record_data; const M = kesMillionToKes;
    const total = M(d.county_total_budget_kes_million);
    const budgetNode = branch('budget.total', 'Approved county budget (total)', total, 'KES', t4, [
      leaf('budget.assembly', 'County Assembly budget', M(d.county_assembly_budget_kes_million), 'KES', t4),
      leaf('budget.executive', 'County Executive budget', M(d.county_executive_budget_kes_million), 'KES', t4),
    ]);
    sections.push({ id: 'budget', title: 'Approved budget', nodes: [budgetNode] });
    const [a, e] = [budgetNode.children[0].amount, budgetNode.children[1].amount];
    if (total !== null && a !== null && e !== null) {
      checks.push({ id: 'budget_split', label: 'Assembly + Executive budget vs total budget', difference_kes: a + e - total, status: Math.abs(a + e - total) <= 100000 ? 'consistent_within_rounding' : 'differs', detail: `Assembly KES ${a.toLocaleString('en-KE')} + Executive KES ${e.toLocaleString('en-KE')} compared with total KES ${total.toLocaleString('en-KE')}. Source figures are rounded to KES 0.1 million.`, evidence: derivedEvidence('assembly_budget + executive_budget − county_total_budget', { assembly_budget: a, executive_budget: e, county_total_budget: total }) });
    }

    const asmTotal = M(d.county_assembly_total_expenditure_kes_million);
    const exeTotal = M(d.county_executive_total_expenditure_kes_million);
    const derivedTotal = M(d.derived_total_expenditure_kes_million);
    const derivedAbs = parseNumber(d.derived_overall_absorption_rate_pct);
    const asm = branch('exp.assembly', 'County Assembly expenditure (as reported)', asmTotal, 'KES', t4, [
      leaf('exp.assembly.recurrent', 'Recurrent', M(d.county_assembly_recurrent_expenditure_kes_million), 'KES', t4),
      leaf('exp.assembly.development', 'Development', M(d.county_assembly_development_expenditure_kes_million), 'KES', t4),
      leaf('exp.assembly.mca_loans', 'MCA car loan and mortgage (as reported)', M(d.mcas_car_loan_mortgage_kes_million), 'KES', t4),
      leaf('exp.assembly.absorption', 'Absorption rate (as reported)', parseNumber(d.county_assembly_absorption_rate_pct), 'percent', t4),
    ]);
    const exe = branch('exp.executive', 'County Executive expenditure (as reported)', exeTotal, 'KES', t4, [
      leaf('exp.executive.recurrent', 'Recurrent', M(d.county_executive_recurrent_expenditure_kes_million), 'KES', t4),
      leaf('exp.executive.development', 'Development', M(d.county_executive_development_expenditure_kes_million), 'KES', t4),
      leaf('exp.executive.absorption', 'Absorption rate (as reported)', parseNumber(d.county_executive_absorption_rate_pct), 'percent', t4),
    ]);
    const totalExp = derivedLeaf('exp.total', 'Total county expenditure (Assembly + Executive)', derivedTotal, 'KES', t4, 'county_assembly_total_expenditure + county_executive_total_expenditure', { county_assembly_total_expenditure: asmTotal, county_executive_total_expenditure: exeTotal }, d.derived_fields_status);
    totalExp.children = [asm, exe];
    const absNode = derivedLeaf('exp.absorption', 'Overall absorption (total expenditure ÷ total budget)', derivedAbs, 'percent', t4, 'derived_total_expenditure ÷ county_total_budget × 100', { derived_total_expenditure: derivedTotal, county_total_budget: total }, d.derived_fields_status, { comparability: 'Platform-derived measure for FY2013/14; FY2014/15 uses a different reported measure (expenditure as % of released funds). Do not compare across years.' });
    sections.push({ id: 'expenditure', title: 'Recurrent and development expenditure', nodes: [totalExp, absNode] });
  } else {
    sections.push({ id: 'budget', title: 'Approved budget', nodes: [], unavailable: 'Table 4 (budget and expenditure) has no usable row for this county in the loaded data.' });
  }

  if (t1) {
    const d = t1.row.record_data; const K = parseKes;
    const total = K(d.total_expenditure_kes);
    const nodes = [branch('econ.total', 'Total expenditure by economic classification (as printed)', total, 'KES', t1, [
      leaf('econ.personnel', 'Personnel emoluments', K(d.personnel_emoluments_kes), 'KES', t1),
      leaf('econ.om', 'Operations and maintenance', K(d.operations_maintenance_kes), 'KES', t1),
      leaf('econ.development', 'Development expenditure', K(d.development_expenditure_kes), 'KES', t1),
      leaf('econ.debt_pending', 'Debt repayment and pending bills', K(d.debt_repayment_pending_bills_kes), 'KES', t1, { missing_reason: NOT_REPORTED }),
    ], { arithmetic_check: d.arithmetic_check || null })];
    sections.push({ id: 'economic', title: 'Economic classification (Table 1)', nodes });
  } else {
    sections.push({ id: 'economic', title: 'Economic classification (Table 1)', nodes: [], unavailable: 'Table 1 has no usable row for this county in the loaded data.' });
  }

  if (t3) {
    const d = t3.row.record_data; const M = kesMillionToKes;
    const line = (key, label) => branch(`om.${key}`, label, M(d[`${key}_expenditure_kes_million`]), 'KES', t3, [
      leaf(`om.${key}.budget`, 'Budget', M(d[`${key}_budget_kes_million`]), 'KES', t3),
      leaf(`om.${key}.absorption`, 'Absorption rate (as reported)', parseNumber(d[`${key}_absorption_pct`]), 'percent', t3),
    ]);
    const mca = line('mca_sitting_allowance', 'MCA sitting allowances (expenditure)');
    mca.children.push(leaf('om.mca_sitting_allowance.count', 'Number of MCAs (as reported)', parseNumber(d.mca_count), 'count', t3));
    mca.children.push(leaf('om.mca_sitting_allowance.avg', 'Average monthly allowance per MCA (as reported)', parseKes(d.average_monthly_sitting_allowance_per_mca_kes), 'KES', t3));
    sections.push({ id: 'operations', title: 'Selected operations and maintenance lines (Table 3)', nodes: [line('travel', 'Travel (expenditure)'), line('vehicle_purchase', 'Vehicle purchase (expenditure)'), mca] });
  }

  if (rc) {
    const d = rc.row.record_data;
    const t1v = parseKes(d.table1_total_kes); const t4v = parseKes(d.table4_assembly_plus_executive_kes);
    checks.push({
      id: 'table1_vs_table4', label: 'Table 1 total vs Table 4 (Assembly + Executive) expenditure',
      table1_total_kes: t1v, table4_total_kes: t4v, difference_kes: neutralDifference('', t4v, t1v),
      recorded_status: d.status || null,
      detail: t1v === null || t4v === null ? 'One side of the comparison is missing.' : `Table 1 total KES ${t1v.toLocaleString('en-KE')}; Table 4 Assembly + Executive KES ${t4v.toLocaleString('en-KE')}; difference KES ${(t4v - t1v).toLocaleString('en-KE')}. Recorded status: ${d.status || 'none'}. Table 4 amounts are published in KES million with one decimal.`,
      evidence: derivedNodeEvidence('table4_assembly_plus_executive − table1_total', { table1_total: t1v, table4_assembly_plus_executive: t4v }, rc.row.review_status),
      source: sourceRef(rc),
    });
  }

  return {
    sections, checks, notes,
    classification_availability: { economic: t1 ? 'available' : 'not_available', programme: 'not_available', note: 'Programme-based classifications are not present in the loaded FY2013/14 county sources and are not estimated.' },
    source_documents: [...sources.keys()],
  };
}

const SNAP_NODES = [
  ['budget_total_kes', 'Approved budget (as reported)', 'KES'],
  ['budget_recurrent_kes', 'Approved recurrent allocation (as reported)', 'KES'],
  ['budget_development_kes', 'Approved development allocation (as reported)', 'KES'],
  ['national_transfers_received_kes', 'National transfers received (as reported)', 'KES'],
  ['own_source_revenue_target_kes', 'Own-source revenue target', 'KES'],
  ['own_source_revenue_actual_kes', 'Own-source revenue collected', 'KES'],
  ['own_source_revenue_to_target_pct', 'Own-source revenue as % of target (as reported)', 'percent'],
  ['total_county_expenditure_kes', 'Total county expenditure (as reported)', 'KES'],
  ['recurrent_expenditure_kes', 'Recurrent expenditure (as reported)', 'KES'],
  ['development_expenditure_kes', 'Development expenditure (as reported)', 'KES'],
  ['recurrent_absorption_rate_pct', 'Recurrent absorption rate (as reported)', 'percent'],
  ['development_absorption_rate_pct', 'Development absorption rate (as reported)', 'percent'],
  ['expenditure_as_pct_of_released_funds', 'Expenditure as % of released funds (as reported)', 'percent'],
];

export function buildFy2014Tree(county, snapshot) {
  if (!snapshot) return { sections: [], checks: [], notes: ['No FY2014/15 county finance record for this county.'], classification_availability: { economic: 'not_available', programme: 'not_available', note: 'No record loaded.' }, source_documents: [] };
  const m = snapshot.metrics ?? {};
  const evidence = reportedEvidence(snapshot.source_status);
  const ctx = { row: { source_document: snapshot.source_document, record_data: {}, source_page: snapshot.source_pdf_page, dataset_key: null, row_number: null }, file: 'county_financial_performance_narrative_47_counties.csv', tableLabel: 'CoB Annual County BIRR FY2014/15 – county narrative' };
  const node = ([key, label, unit]) => {
    const amount = m[key] === undefined ? null : (m[key] === null ? null : Number(m[key]));
    return { id: `fy14.${key}`, label, amount: Number.isFinite(amount) ? amount : null, unit, state: stateOf(Number.isFinite(amount) ? amount : null), derived: false, evidence, source: sourceRef(ctx), children: [], missing_reason: m[key] == null ? NOT_REPORTED : undefined };
  };
  const byKey = Object.fromEntries(SNAP_NODES.map((n) => [n[0], node(n)]));
  const q = m.local_revenue_quarters_kes ?? {};
  byKey.own_source_revenue_actual_kes.children = ['q1', 'q2', 'q3', 'q4'].map((k, i) => ({
    id: `fy14.osr.${k}`, label: `Own-source revenue, quarter ${i + 1}`, amount: q[k] == null ? null : Number(q[k]), unit: 'KES', state: stateOf(q[k] == null ? null : Number(q[k])), derived: false, evidence, source: sourceRef(ctx, { dataset_file: 'county_own_source_revenue_47_counties.csv' }), children: [],
  }));
  const pick = (...keys) => keys.map((k) => byKey[k]);
  return {
    sections: [
      { id: 'budget', title: 'Approved budget', nodes: [{ ...byKey.budget_total_kes, children: pick('budget_recurrent_kes', 'budget_development_kes') }] },
      { id: 'transfers_revenue', title: 'Transfers and own-source revenue', nodes: pick('national_transfers_received_kes', 'own_source_revenue_actual_kes', 'own_source_revenue_target_kes', 'own_source_revenue_to_target_pct') },
      { id: 'expenditure', title: 'Recurrent and development expenditure', nodes: [{ ...byKey.total_county_expenditure_kes, children: pick('recurrent_expenditure_kes', 'development_expenditure_kes') }, ...pick('recurrent_absorption_rate_pct', 'development_absorption_rate_pct', 'expenditure_as_pct_of_released_funds')] },
    ],
    checks: [],
    notes: ['FY2014/15 values are transcribed from narrative text; fields the extraction could not find are shown as not reported.'],
    classification_availability: { economic: 'not_available', programme: 'not_available', note: 'Economic and programme classifications are not present in the loaded FY2014/15 county sources and are not estimated.' },
    source_documents: [snapshot.source_document].filter(Boolean),
  };
}

export function buildCountyBudgetView({ county, fiscalYear, fiscalYearRecord, archive, snapshot, sourceRegister = [] }) {
  const base = {
    county: { code: county.county_code, name: county.county_name },
    fiscal_year: fiscalYear,
    period: { start: fiscalYearRecord?.start_date ?? null, end: fiscalYearRecord?.end_date ?? null },
    data_status: 'HISTORICAL_RECORD_NOT_CURRENT_STATISTICS',
    review_notice: 'Values are staged transcriptions from Controller of Budget reports and await independent review.',
  };
  let built;
  if (fiscalYear === '2013/14') built = buildFy2013Tree(county, archive);
  else if (fiscalYear === '2014/15') built = buildFy2014Tree(county, snapshot);
  else return { ...base, availability: 'not_loaded', sections: [], checks: [], notes: [`No county budget source data is loaded for FY ${fiscalYear}. Loaded years: 2013/14, 2014/15.`], classification_availability: { economic: 'not_available', programme: 'not_available', note: 'Not loaded.' }, sources: [] };
  const anyValue = built.sections.some((s) => s.nodes.some((n) => n.state !== 'missing'));
  const registry = Object.fromEntries(sourceRegister.map((s) => [s.local_filename, s]));
  const sources = built.source_documents.map((file) => ({ file, ...(registry[file] ? { institution: registry[file].institution, title: registry[file].document_title, url: registry[file].source_url ?? registry[file].repository_record_url ?? null, sha256: registry[file].local_sha256 ?? null, retrieval_status: registry[file].retrieval_status ?? null } : { register_entry: 'not found' }) }));
  return { ...base, availability: anyValue ? 'available' : 'unavailable', ...built, sources };
}
