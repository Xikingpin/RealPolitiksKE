// Reproducible frontend test fixtures: runs the real view-model builder over the real source CSVs (no database).
// Usage: node scripts/export_county_budget_fixture.js <countyName> <outDir>
import fs from 'node:fs';
import path from 'node:path';
import { buildCountyBudgetView, FY13_FILES } from '../src/domain/countyBudget.js';
import { COUNTIES, FY, archiveRows, fy14Snapshot, sourceRegister } from '../tests/helpers/realData.js';

const [name = 'Nyandarua', outDir = '../frontend/tests/fixtures'] = process.argv.slice(2);
const county = COUNTIES.find((c) => c.county_name === name);
if (!county) throw new Error(`Unknown county ${name}`);
const archive = Object.fromEntries(Object.entries(FY13_FILES).map(([k, f]) => [k, archiveRows(f)]));
const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
fs.mkdirSync(outDir, { recursive: true });
for (const [fy, args] of [['2013/14', { archive, snapshot: null }], ['2014/15', { archive: {}, snapshot: fy14Snapshot(name) }]]) {
  const view = buildCountyBudgetView({ county, fiscalYear: fy, fiscalYearRecord: FY[fy], sourceRegister, ...args });
  const file = path.join(outDir, `county_budget_${slug}_${fy.replace('/', '_')}.json`);
  fs.writeFileSync(file, `${JSON.stringify({ success: true, data: view }, null, 2)}\n`);
  console.log('wrote', file);
}
