// Test helpers that load the REAL source CSVs from the approved bundle (read-only) and expose them the way the
// database would, so the county drill-down is tested against actual data for all 47 counties.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { countyKeys, countyKey } from '../../src/domain/countyNames.js';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.resolve(here, '../../seeds/data');

export function parseCsv(text) {
  const src = text.replace(/^\uFEFF/, '');
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < src.length; i += 1) {
    const c = src[i];
    if (q) { if (c === '"') { if (src[i + 1] === '"') { cell += '"'; i += 1; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell.length || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.length > 1 || (r[0] ?? '') !== '');
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
export const readCsv = (relPath) => parseCsv(fs.readFileSync(path.join(DATA_DIR, relPath), 'utf8'));

const manifest = readCsv('COMBINED_DATA_MANIFEST.csv');
export const datasetRows = (fileName) => {
  const m = manifest.find((r) => r.file_name === fileName);
  if (!m) throw new Error(`Dataset not in manifest: ${fileName}`);
  return readCsv(m.relative_path);
};
export const sourceRegister = readCsv('COMBINED_SOURCE_REGISTER.csv');

/** Canonical county rows parsed from the seed loader itself (the authority for names/codes). */
export const COUNTIES = (() => {
  const text = fs.readFileSync(path.resolve(here, '../../seeds/run.js'), 'utf8');
  const block = text.slice(text.indexOf('const COUNTY_ROWS'), text.indexOf('const COUNTY_LOOKUP'));
  const out = [...block.matchAll(/\['(\d{3})',\s*(?:'([^']+)'|"([^"]+)")/g)].map((m) => ({ county_code: m[1], county_name: m[2] ?? m[3] }));
  if (out.length !== 47) throw new Error(`Expected 47 counties from run.js, parsed ${out.length}`);
  return out;
})();

export const FY = {
  '2013/14': { id: 1, fiscal_year: '2013/14', start_date: '2013-07-01', end_date: '2014-06-30' },
  '2014/15': { id: 2, fiscal_year: '2014/15', start_date: '2014-07-01', end_date: '2015-06-30' },
};

/** Rows shaped like finance_archive_rows. */
export const archiveRows = (fileName) => datasetRows(fileName).map((record_data, i) => ({
  row_number: i + 1, record_data, source_document: record_data.source_document ?? null, source_page: record_data.pdf_page ?? null,
  review_status: record_data.review_status ?? null, dataset_key: `fixture:${fileName}`,
}));

const num = (v) => { const s = String(v ?? '').trim(); return s === '' ? null : Number(s); };
/** county_finance_snapshots.metrics for FY2014/15, built with the same key mapping as the seed loader. */
export const fy14Snapshot = (countyName) => {
  const keys = countyKeys(countyName);
  const n = datasetRows('county_financial_performance_narrative_47_counties.csv').find((r) => keys.has(countyKey(r.county)));
  const o = datasetRows('county_own_source_revenue_47_counties.csv').find((r) => keys.has(countyKey(r.county))) ?? {};
  if (!n) return null;
  return {
    source_document: 'Controller of Budget Annual County BIRR FY2014/15', source_pdf_page: n.pdf_page_section_starts, source_status: n.source_status,
    metrics: {
      budget_total_kes: num(n.approved_budget_reported_kes), budget_recurrent_kes: num(n.approved_recurrent_allocation_reported_kes), budget_development_kes: num(n.approved_development_allocation_reported_kes),
      national_transfers_received_kes: num(n.national_transfer_received_reported_kes), own_source_revenue_actual_kes: num(n.county_own_source_revenue_actual_kes), own_source_revenue_target_kes: num(n.county_own_source_revenue_target_kes),
      own_source_revenue_to_target_pct: num(n.county_own_source_revenue_to_target_pct), total_county_expenditure_kes: num(n.total_county_expenditure_reported_kes), expenditure_as_pct_of_released_funds: num(n.expenditure_as_pct_of_released_funds),
      recurrent_expenditure_kes: num(n.recurrent_expenditure_reported_kes), development_expenditure_kes: num(n.development_expenditure_reported_kes),
      recurrent_absorption_rate_pct: num(n.recurrent_absorption_rate_pct), development_absorption_rate_pct: num(n.development_absorption_rate_pct),
      local_revenue_quarters_kes: { q1: num(o.q1_local_revenue_kes), q2: num(o.q2_local_revenue_kes), q3: num(o.q3_local_revenue_kes), q4: num(o.q4_local_revenue_kes) },
    },
  };
};
