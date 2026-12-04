import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import pg from 'pg';
import { assertResetAllowed, describeTarget, findForeignSchemas } from '../src/config/dbSafety.js';

const { Client } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(__dirname, '..');
const dataDir = path.join(__dirname, 'data');
const manifestPath = path.join(dataDir, 'COMBINED_DATA_MANIFEST.csv');
const sourceRegisterPath = path.join(dataDir, 'COMBINED_SOURCE_REGISTER.csv');
const EXPECTED = { datasets: 141, rows: 78291, sources: 41 };
const RESTRICTED = /defen[cs]e|national intelligence|military|armed forces|national security/i;

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = text.charCodeAt(0) === 0xFEFF ? 1 : 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
      continue;
    }
    if (ch === '"' && cell.length === 0) { quoted = true; continue; }
    if (ch === ',') { row.push(cell); cell = ''; continue; }
    if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cell); cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = []; continue;
    }
    cell += ch;
  }
  row.push(cell);
  if (row.some((v) => v !== '')) rows.push(row);
  if (quoted) throw new Error('CSV has an unterminated quoted field.');
  return rows;
}
function readCsv(filePath) {
  const raw = fs.readFileSync(filePath);
  const rows = parseCsv(raw.toString('utf8'));
  const headers = rows.shift() || [];
  const objects = rows.map((cells, i) => {
    if (cells.length !== headers.length) throw new Error(`${path.basename(filePath)} row ${i + 2}: expected ${headers.length} columns, got ${cells.length}.`);
    return Object.fromEntries(headers.map((h, j) => [h, cells[j]]));
  });
  return { raw, headers, objects };
}
function num(v) {
  if (v == null || String(v).trim() === '') return null;
  const n = Number(String(v).replace(/,/g, '').trim());
  return Number.isFinite(n) ? n : null;
}
function scaled(v, factor) {
  const n = num(v);
  return n == null ? null : n * factor;
}
function sumNullable(a, b) {
  const left = num(a), right = num(b);
  return left == null || right == null ? null : left + right;
}
function hash(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }

function assertColumnLength(value, maxLength, context) {
  if (value == null || String(value).length <= maxLength) return;

  const diagnostic = {
    ...context,
    value: String(value),
    actualLength: String(value).length,
    maximumLength: maxLength
  };

  console.error('\nDATABASE FIELD LENGTH DIAGNOSTIC');
  console.dir(diagnostic, { depth: null });
  throw new Error(
    `${context.table}.${context.column} exceeds VARCHAR(${maxLength}) ` +
    `(${String(value).length} characters). See DATABASE FIELD LENGTH DIAGNOSTIC above.`
  );
}
function yearFolder(fy) { return fy === '2013/14' ? 'fy2013_14' : 'fy2014_15'; }
function fileFor(fy, name) {
  const folder = path.join(dataDir, yearFolder(fy));
  const direct = path.join(folder, name);
  if (fs.existsSync(direct)) return direct;
  const stack = [folder];
  while (stack.length) {
    const dir = stack.pop();
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) stack.push(p);
      else if (ent.name === name) return p;
    }
  }
  throw new Error(`Missing ${fy} data file: ${name}`);
}
function countyKey(name) {
  return String(name || '').toLowerCase().replace(/county/g, '').replace(/[^a-z0-9]/g, '');
}
const COUNTY_ROWS = [
  ['001','Mombasa','Mombasa','Coast'],['002','Kwale','Kwale','Coast'],['003','Kilifi','Kilifi','Coast'],['004','Tana River','Hola','Coast'],['005','Lamu','Lamu','Coast'],['006','Taita-Taveta','Mwatate','Coast'],
  ['007','Garissa','Garissa','North Eastern'],['008','Wajir','Wajir','North Eastern'],['009','Mandera','Mandera','North Eastern'],['010','Marsabit','Marsabit','Eastern'],['011','Isiolo','Isiolo','Eastern'],['012','Meru','Meru','Eastern'],['013','Tharaka-Nithi','Kathwana','Eastern'],['014','Embu','Embu','Eastern'],['015','Kitui','Kitui','Eastern'],['016','Machakos','Machakos','Eastern'],['017','Makueni','Wote','Eastern'],['018','Nyandarua','Ol Kalou','Central'],['019','Nyeri','Nyeri','Central'],['020','Kirinyaga','Kerugoya','Central'],['021',"Murang'a","Murang'a",'Central'],['022','Kiambu','Kiambu','Central'],['023','Turkana','Lodwar','Rift Valley'],['024','West Pokot','Kapenguria','Rift Valley'],['025','Samburu','Maralal','Rift Valley'],['026','Trans Nzoia','Kitale','Rift Valley'],['027','Uasin Gishu','Eldoret','Rift Valley'],['028','Elgeyo-Marakwet','Iten','Rift Valley'],['029','Nandi','Kapsabet','Rift Valley'],['030','Baringo','Kabarnet','Rift Valley'],['031','Laikipia','Nanyuki','Rift Valley'],['032','Nakuru','Nakuru','Rift Valley'],['033','Narok','Narok','Rift Valley'],['034','Kajiado','Kajiado','Rift Valley'],['035','Kericho','Kericho','Rift Valley'],['036','Bomet','Bomet','Rift Valley'],['037','Kakamega','Kakamega','Western'],['038','Vihiga','Vihiga','Western'],['039','Bungoma','Bungoma','Western'],['040','Busia','Busia','Western'],['041','Siaya','Siaya','Nyanza'],['042','Kisumu','Kisumu','Nyanza'],['043','Homa Bay','Homa Bay','Nyanza'],['044','Migori','Migori','Nyanza'],['045','Kisii','Kisii','Nyanza'],['046','Nyamira','Nyamira','Nyanza'],['047','Nairobi City','Nairobi','Nairobi'],
];
const COUNTY_LOOKUP = new Map(COUNTY_ROWS.flatMap(([code, name]) => {
  const aliases = [name];
  if (name === 'Nairobi City') aliases.push('Nairobi');
  if (name === 'Taita-Taveta') aliases.push('Taita Tateva', 'Taita Taveta');
  if (name === 'Tharaka-Nithi') aliases.push('Tharaka', 'Tharaka-Nthi', 'Tharaka Nthi', 'Tharaka Nithi');
  if (name === 'Elgeyo-Marakwet') aliases.push('Elgeyo Marakwet', 'Elgeyo-Marakwet');
  return aliases.map((alias) => [countyKey(alias), { code, name }]);
}));
function canonicalCounty(name) {
  const found = COUNTY_LOOKUP.get(countyKey(name));
  if (!found) throw new Error(`Unmatched county name '${name}' in extracted data.`);
  return found;
}
function mapSource(record, fallback) {
  return record.source_document || record.source_report || record.source_file || fallback;
}

function validateBundle() {
  console.log('\n[1/5] Validating both fiscal-year bundles before database changes…');
  const { objects: manifest } = readCsv(manifestPath);
  if (manifest.length !== EXPECTED.datasets) throw new Error(`Expected ${EXPECTED.datasets} datasets in combined manifest; found ${manifest.length}.`);
  const counts = { '2013/14': 0, '2014/15': 0 }, rowsByYear = { '2013/14': 0, '2014/15': 0 };
  let totalRows = 0;
  for (const item of manifest) {
    const fp = path.join(dataDir, item.relative_path);
    if (!fs.existsSync(fp)) throw new Error(`Missing CSV ${item.relative_path}`);
    const { raw, headers, objects } = readCsv(fp);
    if (hash(raw) !== item.sha256) throw new Error(`SHA-256 mismatch: ${item.relative_path}`);
    if (raw.length !== Number(item.file_size_bytes)) throw new Error(`File-size mismatch: ${item.relative_path}`);
    if (headers.length !== Number(item.column_count)) throw new Error(`Column count mismatch: ${item.relative_path}`);
    if (objects.length !== Number(item.row_count)) throw new Error(`Row count mismatch: ${item.relative_path}`);
    if (item.promote_to_curated?.toLowerCase() === 'true') throw new Error(`Unexpected source dataset marked for automatic curated promotion: ${item.file_name}`);
    for (const record of objects) {
      if (Object.values(record).some((value) => RESTRICTED.test(String(value || '')))) {
        throw new Error(`Out-of-scope text remains in ${item.file_name}; refusing to load.`);
      }
    }
    counts[item.fiscal_year] += 1;
    rowsByYear[item.fiscal_year] += objects.length;
    totalRows += objects.length;
  }
  const { objects: sources } = readCsv(sourceRegisterPath);
  if (sources.length !== EXPECTED.sources) throw new Error(`Expected ${EXPECTED.sources} source records; found ${sources.length}.`);
  if (totalRows !== EXPECTED.rows) throw new Error(`Expected ${EXPECTED.rows} rows; found ${totalRows}.`);
  if (counts['2013/14'] !== 114 || counts['2014/15'] !== 27) throw new Error(`Unexpected per-year dataset counts: ${JSON.stringify(counts)}`);
  console.log(`  ✓ FY2013/14: ${counts['2013/14']} datasets · ${rowsByYear['2013/14'].toLocaleString()} rows`);
  console.log(`  ✓ FY2014/15: ${counts['2014/15']} datasets · ${rowsByYear['2014/15'].toLocaleString()} rows`);
  console.log(`  ✓ ${sources.length} source records · ${totalRows.toLocaleString()} total CSV rows · hashes, sizes and columns verified`);
  return { manifest, sources, rowsByYear };
}
function getDatabaseName(connectionString) {
  const url = new URL(connectionString);
  return decodeURIComponent(url.pathname.replace(/^\//, ''));
}
function runMigrations() {
  console.log('\n[3/5] Applying clean application migrations only…');
  const command = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const result = spawnSync(command, ['run', 'migrate'], {
    cwd: backendDir, stdio: 'inherit', shell: process.platform === 'win32', env: process.env,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Clean migrations failed with exit code ${result.status}.`);
}

async function seedReferenceData(client) {
  for (const [fiscalYear, startYear, endYear] of [['2013/14', 2013, 2014], ['2014/15', 2014, 2015]]) {
    await client.query(`
      INSERT INTO fiscal_years (fiscal_year,start_year,end_year,start_date,end_date,is_estimated,is_current)
      VALUES ($1,$2,$3,$4,$5,FALSE,$6)
      ON CONFLICT (fiscal_year) DO UPDATE SET start_year=EXCLUDED.start_year,end_year=EXCLUDED.end_year,
        start_date=EXCLUDED.start_date,end_date=EXCLUDED.end_date,is_current=EXCLUDED.is_current;
    `, [fiscalYear, startYear, endYear, `${startYear}-07-01`, `${endYear}-06-30`, fiscalYear === '2014/15']);
  }
  await client.query(`UPDATE fiscal_years SET is_current = (fiscal_year='2014/15');`);
  await client.query(`
    INSERT INTO arms_of_government (code,name,description) VALUES
    ('EXECUTIVE','Executive','Executive arm of the Government of Kenya.'),
    ('LEGISLATURE','Legislature','Legislative arm comprising Parliament.'),
    ('JUDICIARY','Judiciary','Judicial arm of the Government of Kenya.')
    ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name,description=EXCLUDED.description;
  `);
  for (const [code,name,capital,region] of COUNTY_ROWS) {
    await client.query(`INSERT INTO counties (county_code,county_name,capital,region) VALUES ($1,$2,$3,$4)
      ON CONFLICT (county_code) DO UPDATE SET county_name=EXCLUDED.county_name,capital=EXCLUDED.capital,region=EXCLUDED.region;`,
    [code,name,capital,region]);
  }
}

async function loadArchive(client, manifestRows, sourceRows) {
  console.log('\n[4/5] Loading extracted source records into the searchable archive…');
  let datasetCount = 0, rowCount = 0;
  const fiscalIds = {};
  for (const fy of ['2013/14','2014/15']) {
    const r = await client.query('SELECT id FROM fiscal_years WHERE fiscal_year=$1', [fy]);
    fiscalIds[fy] = r.rows[0].id;
  }
  for (const item of manifestRows) {
    const { objects } = readCsv(path.join(dataDir, item.relative_path));
    const fiscalYearId = fiscalIds[item.fiscal_year];
    const datasetKey = `FY${item.fiscal_year.replace('/','_')}__${item.file_name.replace(/\.csv$/i,'')}`;
    const insert = await client.query(`
      INSERT INTO finance_archive_datasets (
        fiscal_year_id,dataset_key,file_name,dataset_role,expected_row_count,expected_column_count,
        file_size_bytes,sha256,include_in_raw_import,promote_to_curated,superseded_or_duplicate,
        loader_note,actual_row_count,hash_verified,row_count_verified
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,TRUE,FALSE,FALSE,$9,$10,TRUE,TRUE)
      ON CONFLICT (dataset_key) DO UPDATE SET
        expected_row_count=EXCLUDED.expected_row_count,expected_column_count=EXCLUDED.expected_column_count,
        file_size_bytes=EXCLUDED.file_size_bytes,sha256=EXCLUDED.sha256,loader_note=EXCLUDED.loader_note,
        actual_row_count=EXCLUDED.actual_row_count,hash_verified=TRUE,row_count_verified=TRUE
      RETURNING id;
    `,[fiscalYearId,datasetKey,item.file_name,item.dataset_role,Number(item.row_count),Number(item.column_count),
      Number(item.file_size_bytes),item.sha256,item.loader_note || item.integration_role,objects.length]);
    const datasetId = insert.rows[0].id;
    const batchSize = 120;
    for (let start=0; start<objects.length; start+=batchSize) {
      const batch=objects.slice(start,start+batchSize), values=[];
      const groups=batch.map((record,offset)=>{
        const rowNum=start+offset+1;
        const sourceDoc=record.source_document || record.source_report || record.document_title || record.source_file || item.source_file || item.file_name;
        const sourcePage=record.pdf_page || record.source_pdf_page || record.source_printed_page || null;
        const sourceLocation=record.printed_page || record.source_table || record.source_cell || record.source_locator || null;
        const reviewStatus=record.review_status || record.manual_review_status || record.source_status || record.status || record.data_status || item.integration_role || null;

        assertColumnLength(sourcePage, 40, {
          table: 'public.finance_archive_rows',
          column: 'source_page',
          dataset: item.file_name,
          fiscalYear: item.fiscal_year,
          rowNumber: rowNum,
          sourceDocument: sourceDoc,
          sourcePageCandidates: {
            pdf_page: record.pdf_page,
            source_pdf_page: record.source_pdf_page,
            source_printed_page: record.source_printed_page
          }
        });

        values.push(datasetId,rowNum,JSON.stringify(record),sourceDoc,sourcePage,sourceLocation,reviewStatus);
        const p=values.length-7;
        return `($${p+1},$${p+2},$${p+3}::jsonb,$${p+4},$${p+5},$${p+6},$${p+7})`;
      });
      await client.query(`INSERT INTO finance_archive_rows(dataset_id,row_number,record_data,source_document,source_page,source_location,review_status)
        VALUES ${groups.join(',')} ON CONFLICT(dataset_id,row_number) DO NOTHING;`,values);
    }
    datasetCount += 1; rowCount += objects.length;
  }
  for (const source of sourceRows) {
    const fiscalYearId=fiscalIds[source.fiscal_year];
    const sourceKey=`FY${source.fiscal_year.replace('/','_')}_${source.source_key}`;

    const originalPeriod = source.fiscal_year_or_period || null;
    // Keep the indexed period label concise, while preserving the full source wording in notes.
    const fiscalYearOrPeriod = originalPeriod && originalPeriod.length > 40
      ? (source.fiscal_year || null)
      : originalPeriod;
    const sourceNotes = [
      source.notes || null,
      originalPeriod && originalPeriod.length > 40
        ? `Original fiscal_year_or_period: ${originalPeriod}`
        : null
    ].filter(Boolean).join('\n') || null;

    assertColumnLength(fiscalYearOrPeriod, 40, {
      table: 'public.finance_archive_sources',
      column: 'fiscal_year_or_period',
      sourceKey,
      fiscalYear: source.fiscal_year,
      documentTitle: source.document_title,
      originalValue: originalPeriod
    });

    await client.query(`
      INSERT INTO finance_archive_sources (
        source_key,archive_fiscal_year_id,institution,document_title,fiscal_year_or_period,document_type,
        source_url,repository_record_url,local_filename,local_file_size_bytes,local_sha256,pdf_pages,
        access_mode,retrieval_status,review_status,notes
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
      ON CONFLICT(source_key) DO UPDATE SET archive_fiscal_year_id=EXCLUDED.archive_fiscal_year_id,
        institution=EXCLUDED.institution,document_title=EXCLUDED.document_title,fiscal_year_or_period=EXCLUDED.fiscal_year_or_period,
        document_type=EXCLUDED.document_type,source_url=EXCLUDED.source_url,repository_record_url=EXCLUDED.repository_record_url,
        local_filename=EXCLUDED.local_filename,local_file_size_bytes=EXCLUDED.local_file_size_bytes,
        local_sha256=EXCLUDED.local_sha256,pdf_pages=EXCLUDED.pdf_pages,access_mode=EXCLUDED.access_mode,
        retrieval_status=EXCLUDED.retrieval_status,review_status=EXCLUDED.review_status,notes=EXCLUDED.notes;
    `,[sourceKey,fiscalYearId,source.institution||null,source.document_title,fiscalYearOrPeriod,
      source.document_type||null,source.source_url||null,source.repository_record_url||null,source.local_filename||null,
      num(source.local_file_size_bytes),source.local_sha256||null,num(source.pdf_pages),source.access_mode||null,
      source.retrieval_status||null,source.review_status||null,sourceNotes]);
  }
  return { datasetCount, rowCount };
}

async function insertBudget(client, fiscalYear, fields) {
  const fy = await client.query('SELECT id FROM fiscal_years WHERE fiscal_year=$1', [fiscalYear]);
  const values = [fy.rows[0].id, fields.budget_estimate, fields.supplementary_estimate, fields.revised_estimate,
    fields.actual_expenditure, fields.recurrent_expenditure, fields.development_expenditure, fields.debt_service,
    fields.county_transfers, fields.revenue_forecast, fields.revenue_actual, fields.fiscal_deficit,
    fields.financing_domestic, fields.financing_external, fields.public_debt, fields.notes, fields.source_document,
    fields.source_pdf_page, fields.source_table, fields.source_status, fields.measurement_basis];
  await client.query(`
    INSERT INTO national_budget (
      fiscal_year_id,budget_estimate,supplementary_estimate,revised_estimate,actual_expenditure,
      recurrent_expenditure,development_expenditure,debt_service,county_transfers,revenue_forecast,
      revenue_actual,fiscal_deficit,financing_domestic,financing_external,public_debt,notes,
      source_document,source_pdf_page,source_table,source_status,measurement_basis
    ) VALUES (${values.map((_,i)=>`$${i+1}`).join(',')})
    ON CONFLICT(fiscal_year_id) DO UPDATE SET
      budget_estimate=EXCLUDED.budget_estimate,supplementary_estimate=EXCLUDED.supplementary_estimate,
      revised_estimate=EXCLUDED.revised_estimate,actual_expenditure=EXCLUDED.actual_expenditure,
      recurrent_expenditure=EXCLUDED.recurrent_expenditure,development_expenditure=EXCLUDED.development_expenditure,
      debt_service=EXCLUDED.debt_service,county_transfers=EXCLUDED.county_transfers,
      revenue_forecast=EXCLUDED.revenue_forecast,revenue_actual=EXCLUDED.revenue_actual,
      fiscal_deficit=EXCLUDED.fiscal_deficit,financing_domestic=EXCLUDED.financing_domestic,
      financing_external=EXCLUDED.financing_external,public_debt=EXCLUDED.public_debt,
      notes=EXCLUDED.notes,source_document=EXCLUDED.source_document,source_pdf_page=EXCLUDED.source_pdf_page,
      source_table=EXCLUDED.source_table,source_status=EXCLUDED.source_status,measurement_basis=EXCLUDED.measurement_basis;
  `, values);
}

async function insertMacro(client, fiscalYear, indicatorCode, indicatorName, value, unit, date, sourceName, notes) {
  if (value == null) return;
  const fy = await client.query('SELECT id FROM fiscal_years WHERE fiscal_year=$1', [fiscalYear]);
  await client.query(`INSERT INTO macro_data(fiscal_year_id,indicator_code,indicator_name,observation_date,value_numeric,unit,source_name,notes)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8);`, [fy.rows[0].id,indicatorCode,indicatorName,date,value,unit,sourceName,notes]);
}

async function seedPopulation(client) {
  console.log('  • Seeding county population projections…');
  const fy13 = readCsv(fileFor('2013/14','population_county_projections_2013_2014.csv')).objects;
  const fy14 = readCsv(fileFor('2014/15','county_population_projection_2015.csv')).objects;
  const all = [
    ...fy13.map((r)=>({county:r.county_name,year:num(r.year),population:num(r.population_persons),source:r.source_document,status:r.status||'OFFICIAL_PROJECTION'})),
    ...fy14.map((r)=>({county:r.county,year:num(r.calendar_year),population:num(r.population_projection),source:'2009 Kenya Population and Housing Census: Analytical Report on Population Dynamics, Appendix 6',status:r.status||'OFFICIAL_PROJECTION'})),
  ];
  for (const r of all) {
    const c=canonicalCounty(r.county);
    if (!r.population || !r.year) continue;
    await client.query(`INSERT INTO county_population(county_id,data_year,population,is_census_actual,is_estimated,source_document,source_status)
      SELECT id,$2,$3,FALSE,TRUE,$4,$5 FROM counties WHERE county_code=$1
      ON CONFLICT(county_id,data_year) DO UPDATE SET population=EXCLUDED.population,is_census_actual=FALSE,is_estimated=TRUE,
      source_document=EXCLUDED.source_document,source_status=EXCLUDED.source_status;`,[c.code,r.year,r.population,r.source,r.status]);
  }
}

async function seedAgriculture(client) {
  console.log('  • Seeding county maize observations…');
  const oldRows=readCsv(fileFor('2013/14','agriculture_maize_county_2013_2014.csv')).objects;
  const newRows=readCsv(fileFor('2014/15','county_maize_area_production_yield_2015.csv')).objects;
  const staged=[];
  for (const r of oldRows) staged.push({county:r.county,year:num(r.year),area:num(r.area_hectares),production:num(r.production_metric_tonnes),yield:num(r.yield_mt_per_ha_source) ?? num(r.yield_mt_per_ha_calculated),status:r.source_status,source:r.source_document,period:'calendar_year'});
  const grouped=new Map();
  for (const r of newRows) {
    const k=`${r.county}|${r.calendar_year}`;
    const g=grouped.get(k)||{county:r.county,year:num(r.calendar_year),area:null,production:null,yield:null,status:r.status,source:'KNBS/NIPFN-hosted Maize Production 2012–2020 workbook; underlying source identified as Kilimodata',period:r.period_basis||'calendar_year'};
    if (r.indicator==='Area (HA)') g.area=num(r.value);
    if (r.indicator==='Production (MT)') g.production=num(r.value);
    if (r.indicator==='Yield(MT/HA)') g.yield=num(r.value);
    grouped.set(k,g);
  }
  staged.push(...grouped.values());
  for (const r of staged) {
    const c=canonicalCounty(r.county);
    assertColumnLength(r.period, 40, {
      table: 'public.county_crop_production',
      column: 'period_basis',
      county: r.county,
      year: r.year
    });

    await client.query(`INSERT INTO county_crop_production(county_id,crop,data_year,area_ha,production_tonnes,source_document,is_estimated,yield_tonnes_per_ha,source_status,period_basis)
      SELECT id,'maize',$2,$3,$4,$5,FALSE,$6,$7,$8 FROM counties WHERE county_code=$1
      ON CONFLICT(county_id,crop,data_year) DO UPDATE SET area_ha=EXCLUDED.area_ha,production_tonnes=EXCLUDED.production_tonnes,
      source_document=EXCLUDED.source_document,is_estimated=FALSE,yield_tonnes_per_ha=EXCLUDED.yield_tonnes_per_ha,
      source_status=EXCLUDED.source_status,period_basis=EXCLUDED.period_basis;`,
      [c.code,r.year,r.area,r.production,r.source,r.yield,r.status||'SOURCE_AS_SUPPLIED_REQUIRES_REVIEW',r.period]);
  }
}

async function seedCountySnapshots(client) {
  console.log('  • Seeding county finance snapshots without reclassifying transfers or county budget lines…');
  const fy13Id=(await client.query("SELECT id FROM fiscal_years WHERE fiscal_year='2013/14'")).rows[0].id;
  const fy14Id=(await client.query("SELECT id FROM fiscal_years WHERE fiscal_year='2014/15'")).rows[0].id;
  const t4=readCsv(fileFor('2013/14','FY2013_14_CoB_County_Budget_And_Expenditure_By_County_Table_4_STAGING.csv')).objects;
  const profiles=readCsv(fileFor('2013/14','FY2013_14_CoB_County_Profile_Manual_Corrections_STAGING.csv')).objects;
  const profileByCounty=new Map();
  for (const p of profiles) {
    const arr=profileByCounty.get(countyKey(p.county_name))||{};
    arr[p.field_name]=p.corrected_staging_value===''?null:num(p.corrected_staging_value);
    arr.source_document=p.source_document; arr.pdf_page=p.pdf_page; arr.printed_page=p.printed_page; arr.review_status=p.review_status;
    profileByCounty.set(countyKey(p.county_name),arr);
  }
  for (const r of t4) {
    const c=canonicalCounty(r.county_name_as_reported);
    const p=profileByCounty.get(countyKey(r.county_name_as_reported))||{};
    const m={
      budget_total_kes_million:num(r.county_total_budget_kes_million),
      assembly_budget_kes_million:num(r.county_assembly_budget_kes_million),
      executive_budget_kes_million:num(r.county_executive_budget_kes_million),
      assembly_recurrent_expenditure_kes_million:num(r.county_assembly_recurrent_expenditure_kes_million),
      assembly_development_expenditure_kes_million:num(r.county_assembly_development_expenditure_kes_million),
      assembly_total_expenditure_kes_million:num(r.county_assembly_total_expenditure_kes_million),
      executive_recurrent_expenditure_kes_million:num(r.county_executive_recurrent_expenditure_kes_million),
      executive_development_expenditure_kes_million:num(r.county_executive_development_expenditure_kes_million),
      total_county_expenditure_kes_million:num(r.derived_total_expenditure_kes_million),
      executive_absorption_pct:num(r.county_executive_absorption_rate_pct),
      assembly_absorption_pct:num(r.county_assembly_absorption_rate_pct),
      derived_overall_absorption_pct:num(r.derived_overall_absorption_rate_pct),
      profile_fields:p,
      county_transfer_fields_are_not_equitable_share_outturn:true,
    };
    assertColumnLength(r.pdf_page, 40, {
      table: 'public.county_finance_snapshots',
      column: 'source_pdf_page',
      county: r.county_name_as_reported,
      fiscalYear: '2013/14'
    });
    assertColumnLength(r.printed_page, 40, {
      table: 'public.county_finance_snapshots',
      column: 'source_printed_page',
      county: r.county_name_as_reported,
      fiscalYear: '2013/14'
    });

    await client.query(`INSERT INTO county_finance_snapshots(county_id,fiscal_year_id,metrics,source_document,source_pdf_page,source_printed_page,source_status)
      SELECT id,$2,$3::jsonb,$4,$5,$6,$7 FROM counties WHERE county_code=$1
      ON CONFLICT(county_id,fiscal_year_id) DO UPDATE SET metrics=EXCLUDED.metrics,source_document=EXCLUDED.source_document,
      source_pdf_page=EXCLUDED.source_pdf_page,source_printed_page=EXCLUDED.source_printed_page,source_status=EXCLUDED.source_status;`,
      [c.code,fy13Id,JSON.stringify(m),r.source_document,r.pdf_page,r.printed_page,`STAGED_TRANSCRIPTION; ${r.review_status}; profile supplement is manual source transcription and awaits independent review`]);
  }
  const narratives=readCsv(fileFor('2014/15','county_financial_performance_narrative_47_counties.csv')).objects;
  const own=readCsv(fileFor('2014/15','county_own_source_revenue_47_counties.csv')).objects;
  const ownMap=new Map(own.map((r)=>[countyKey(r.county),r]));
  for (const r of narratives) {
    const c=canonicalCounty(r.county);
    const ownRow=ownMap.get(countyKey(r.county))||{};
    const metrics={
      budget_total_kes:num(r.approved_budget_reported_kes),
      budget_recurrent_kes:num(r.approved_recurrent_allocation_reported_kes),
      budget_development_kes:num(r.approved_development_allocation_reported_kes),
      national_transfers_received_kes:num(r.national_transfer_received_reported_kes),
      own_source_revenue_actual_kes:num(r.county_own_source_revenue_actual_kes),
      own_source_revenue_target_kes:num(r.county_own_source_revenue_target_kes),
      own_source_revenue_to_target_pct:num(r.county_own_source_revenue_to_target_pct),
      total_county_expenditure_kes:num(r.total_county_expenditure_reported_kes),
      expenditure_as_pct_of_released_funds:num(r.expenditure_as_pct_of_released_funds),
      recurrent_expenditure_kes:num(r.recurrent_expenditure_reported_kes),
      development_expenditure_kes:num(r.development_expenditure_reported_kes),
      recurrent_absorption_rate_pct:num(r.recurrent_absorption_rate_pct),
      development_absorption_rate_pct:num(r.development_absorption_rate_pct),
      local_revenue_quarters_kes:{q1:num(ownRow.q1_local_revenue_kes),q2:num(ownRow.q2_local_revenue_kes),q3:num(ownRow.q3_local_revenue_kes),q4:num(ownRow.q4_local_revenue_kes)},
      local_revenue_target_kes:num(ownRow.annual_local_revenue_target_kes),
      local_revenue_actual_kes:num(ownRow.total_local_revenue_kes),
      source_values_missing_are_null:true,
    };
    assertColumnLength(r.pdf_page_section_starts, 40, {
      table: 'public.county_finance_snapshots',
      column: 'source_pdf_page',
      county: r.county,
      fiscalYear: '2014/15'
    });

    await client.query(`INSERT INTO county_finance_snapshots(county_id,fiscal_year_id,metrics,source_document,source_pdf_page,source_printed_page,source_status)
      SELECT id,$2,$3::jsonb,'Controller of Budget Annual County BIRR FY2014/15',$4,NULL,$5 FROM counties WHERE county_code=$1
      ON CONFLICT(county_id,fiscal_year_id) DO UPDATE SET metrics=EXCLUDED.metrics,source_document=EXCLUDED.source_document,
      source_pdf_page=EXCLUDED.source_pdf_page,source_printed_page=EXCLUDED.source_printed_page,source_status=EXCLUDED.source_status;`,
      [c.code,fy14Id,JSON.stringify(metrics),r.pdf_page_section_starts,r.source_status]);
  }
}

async function seedMacroAndBudget(client) {
  console.log('  • Seeding national budget aggregates and macro indicators…');
  // FY 2013/14: revised gross estimate and implementation outturn from CoB Table 3.8.
  const oldRecurrent=938.0e9, oldDevelopment=463.6e9;
  const oldRecurrentActual=897.9e9, oldDevelopmentActual=241.1e9;
  await insertBudget(client,'2013/14',{
    budget_estimate:null, supplementary_estimate:null, revised_estimate:oldRecurrent+oldDevelopment,
    actual_expenditure:oldRecurrentActual+oldDevelopmentActual,recurrent_expenditure:oldRecurrentActual,
    development_expenditure:oldDevelopmentActual,debt_service:160.6e9,county_transfers:193.4e9,
    revenue_forecast:959.85e9,revenue_actual:928.84e9,fiscal_deficit:309.4e9,
    financing_domestic:201.7e9,financing_external:106.4e9,public_debt:2422.832e9,
    notes:'CoB Table 3.8 national recurrent and development only; county government line excluded from national expenditure. Revised estimate is gross (KES 938.0bn recurrent + KES 463.6bn development). Actual expenditure KES 897.9bn recurrent + KES 241.1bn development. County transfers field records CoB exchequer issues (release), not county expenditure. Tax and non-tax revenue only; debt, grants and other receipts excluded from revenue_actual. Budget estimate is NULL because complete original vote total cannot be shown without retaining excluded out-of-scope lines.',
    source_document:'Controller of Budget National Government BIRR FY2013/14; National Treasury Annual Public Debt Report 2013/14',
    source_pdf_page:'BIRR PDF p.29; Debt report p.6-7, 18',source_table:'CoB Tables 3.1, 3.7, 3.8; Treasury Tables 1.1-1.2',
    source_status:'OFFICIAL_SOURCE_TRANSCRIPTION; source and reconciliation review statuses retained in Finance Archive',
    measurement_basis:'FY 2013/14. Revised_estimate is gross estimates from CoB Table 3.8. Debt service from Treasury public debt service series (160.6bn), which differs from CoB CFS Public Debt expenditure; both source values remain separately archived. Fiscal deficit and borrowing from Treasury report.'
  });
  // FY 2014/15: revised net estimates (CoB BIRR table 3.11), clearly labelled as net of AIA.
  const fy14agg=readCsv(fileFor('2014/15','national_budget_performance_aggregate.csv')).objects;
  const rec=fy14agg.find((r)=>r.budget_line==='Recurrent'), dev=fy14agg.find((r)=>r.budget_line==='Development'), county=fy14agg.find((r)=>r.budget_line==='County Governments');
  const revNet=scaled(sumNullable(rec?.revised_net_estimates_kes_mn,dev?.revised_net_estimates_kes_mn),1e6);
  const gross=scaled(sumNullable(rec?.annual_gross_estimate_kes_mn,dev?.annual_gross_estimate_kes_mn),1e6);
  const actual=scaled(sumNullable(rec?.cumulative_expenditure_kes_mn,dev?.cumulative_expenditure_kes_mn),1e6);
  const revenues=readCsv(fileFor('2014/15','national_treasury_revenue_sources_2014_15.csv')).objects;
  const tax=revenues.find((r)=>r.source_of_funds==='Total tax income'), nonTax=revenues.find((r)=>r.source_of_funds==='Total non-tax income');
  const debts=readCsv(fileFor('2014/15','public_debt_stock_and_ratios_2014_2015.csv')).objects;
  const totalDebt=debts.find((r)=>r.measure==='Total public debt including guaranteed debt');
  const debtServiceRows=readCsv(fileFor('2014/15','public_debt_service_2011_2015.csv')).objects;
  const debtService=debtServiceRows.find((r)=>r.year_ending_june==='2015');
  await insertBudget(client,'2014/15',{
    budget_estimate:gross,supplementary_estimate:null,revised_estimate:revNet,actual_expenditure:actual,
    recurrent_expenditure:scaled(rec?.cumulative_expenditure_kes_mn,1e6),development_expenditure:scaled(dev?.cumulative_expenditure_kes_mn,1e6),
    debt_service:scaled(debtService?.total_public_debt_service_kes_million,1e6),
    county_transfers:scaled(county?.cumulative_exchequer_issues_kes_mn,1e6),
    revenue_forecast:scaled(sumNullable(tax?.revised_estimates_kes_billion,nonTax?.revised_estimates_kes_billion),1e9),
    revenue_actual:scaled(sumNullable(tax?.actual_receipts_kes_billion,nonTax?.actual_receipts_kes_billion),1e9),
    fiscal_deficit:null,
    financing_domestic:scaled(revenues.find((r)=>r.source_of_funds==='Net domestic borrowing')?.actual_receipts_kes_billion,1e9),
    financing_external:null,public_debt:scaled(totalDebt?.value,1e6),
    notes:'CoB Table 3.11 national recurrent and development only; County Governments row excluded from national expenditure. budget_estimate is annual gross estimates; revised_estimate is revised net estimates (gross less appropriations in aid), as reported. County transfers field records County Governments exchequer issues/releases, not county expenditure. Revenue totals are tax plus non-tax only; the broader Exchequer receipt total includes financing, grants and other items and is not treated as revenue.',
    source_document:'Controller of Budget Annual National and County BIRR FY2014/15; National Treasury Annual Public Debt Management Report 2014/15',
    source_pdf_page:'National BIRR pp.1-98; County BIRR pp.1-305; Debt report Tables 1-2 and debt-service series',
    source_table:'CoB Tables 3.1, 3.11; Treasury Table 1-2 and debt-service table',
    source_status:'OFFICIAL_SOURCE_TRANSCRIPTION; county narrative values marked source-status as supplied and incomplete fields remain NULL',
    measurement_basis:'FY 2014/15. Actual and revised national estimates from CoB Table 3.11, which reports revised net estimates. Annual gross estimate shown separately. Debt stock includes guaranteed debt. Debt service is public debt service flow FY ended June 2015.'
  });

  // Calendar-year values are intentionally labelled as such; they are not fiscal-year totals.
  const indicators=[
    ['2013/14','GDP_GROWTH','Real GDP growth',5.4,'%','2014-12-31','KNBS Economic Survey 2018 Table 0','Calendar-year 2014; later publication vintage (2018), not FY average.'],
    ['2013/14','GDP_NOMINAL','GDP at market prices',5402600000000,'KES','2014-12-31','KNBS Economic Survey 2018 Table 0','Calendar-year 2014 GDP; later publication vintage; KES 5,402.6bn.'],
    ['2013/14','POPULATION','Population projection',42961187,'persons','2014-12-31','2009 Census Population Dynamics Appendix 6','Calendar-year 2014 2009-census-based projection, not an actual census count.'],
    ['2013/14','INFLATION','Annual inflation (June, year-on-year)',7.39,'%','2014-06-30','KNBS CPI monthly releases; February 2009=100 base','June 2014 year-on-year inflation, at FY close.'],
    ['2013/14','CPI_INDEX','Overall Consumer Price Index',149.91,'index (Feb 2009=100)','2014-06-30','KNBS CPI monthly releases','June 2014 overall CPI index.'],
    ['2013/14','DEBT_TO_GDP','Public debt to GDP ratio (published)',47.9,'%','2014-06-30','National Treasury Annual Public Debt Report 2013/14 Table 1.1','Published ratio and report GDP denominator; not recalculated.'],
    ['2014/15','GDP_GROWTH','Real GDP growth',5.6,'%','2015-12-31','KNBS Economic Survey 2016 Table 0','Calendar-year 2015 value, provisional in publication; not FY growth.'],
    ['2014/15','GDP_NOMINAL','GDP at market prices',6224369900000,'KES','2015-12-31','KNBS Economic Survey 2016 Table 0','Calendar-year 2015 value, provisional in publication; KES 6,224.3699bn.'],
    ['2014/15','POPULATION','Population projection',44156577,'persons','2015-12-31','2009 Census Population Dynamics Appendix 6','Calendar-year 2015 2009-census-based projection for county consistency; KNBS Economic Survey 2016 has a separately published 44.2m provisional figure.'],
    ['2014/15','INFLATION','Annual inflation (June, year-on-year)',7.03,'%','2015-06-30','KNBS CPI and Inflation Rates June 2015 Table 2','June 2015 year-on-year inflation, at FY close.'],
    ['2014/15','CPI_INDEX','Overall Consumer Price Index',160.46,'index (Feb 2009=100)','2015-06-30','KNBS CPI and Inflation Rates June 2015 Table 2','June 2015 overall CPI index.'],
    ['2014/15','DEBT_TO_GDP','Public debt to GDP ratio (published)',49.9,'%','2015-06-30','National Treasury Annual Public Debt Management Report 2014/15 Table 1-2','Published total debt including guaranteed debt to GDP ratio; report GDP denominator KES 5,703,321m.'],
  ];
  for (const row of indicators) await insertMacro(client,...row);
}

async function verify(client) {
  const r=await client.query(`
    SELECT
      (SELECT COUNT(*) FROM finance_archive_datasets)::int AS datasets,
      (SELECT COALESCE(SUM(actual_row_count),0) FROM finance_archive_datasets)::bigint AS declared_rows,
      (SELECT COUNT(*) FROM finance_archive_rows)::bigint AS stored_rows,
      (SELECT COUNT(*) FROM finance_archive_sources)::int AS sources,
      (SELECT COUNT(*) FROM counties)::int AS counties,
      (SELECT COUNT(*) FROM arms_of_government)::int AS arms,
      (SELECT COUNT(*) FROM fiscal_years)::int AS fiscal_years,
      (SELECT COUNT(*) FROM national_budget)::int AS budget_years,
      (SELECT COUNT(*) FROM macro_data)::int AS macro_observations,
      (SELECT COUNT(*) FROM county_population)::int AS county_population_rows,
      (SELECT COUNT(*) FROM county_crop_production WHERE crop='maize')::int AS county_maize_rows,
      (SELECT COUNT(*) FROM county_finance_snapshots)::int AS county_finance_snapshots,
      (SELECT COUNT(*) FROM finance_archive_datasets WHERE hash_verified AND row_count_verified)::int AS datasets_verified,
      (SELECT COUNT(*) FROM finance_archive_datasets WHERE promote_to_curated)::int AS promoted_datasets
  `);
  const s=r.rows[0];
  const must={datasets:141,declared_rows:78291,stored_rows:78291,sources:41,counties:47,arms:3,fiscal_years:2,budget_years:2,
    macro_observations:12,county_population_rows:141,county_maize_rows:141,county_finance_snapshots:94,datasets_verified:141,promoted_datasets:0};
  for (const [k,v] of Object.entries(must)) if (Number(s[k])!==v) throw new Error(`Post-load check ${k}: expected ${v}, got ${s[k]}.`);
  const years=await client.query(`SELECT fy.fiscal_year,COUNT(d.id)::int datasets,COALESCE(SUM(d.actual_row_count),0)::bigint rows
    FROM fiscal_years fy
    LEFT JOIN finance_archive_datasets d ON d.fiscal_year_id=fy.id
    GROUP BY fy.id, fy.fiscal_year, fy.start_year
    ORDER BY fy.start_year`);
  if (years.rows.length!==2 || Number(years.rows[0].datasets)!==114 || Number(years.rows[1].datasets)!==27) throw new Error('Per-year archive counts failed.');
  return { ...s, by_year: years.rows };
}

async function verifyOnly() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing. Configure the same environment used by the seed command.');
  const databaseName = getDatabaseName(process.env.DATABASE_URL);
  console.log('KENYA FISCAL COMMAND · READ-ONLY DATABASE VERIFICATION');
  console.log(`Target database: ${databaseName || '(name unavailable)'}`);
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const state = await verify(client);
    console.log('\nDATABASE VERIFICATION PASSED');
    console.table({ ...state, by_year: JSON.stringify(state.by_year) });
    console.log('Read-only verification completed. No tables, schemas or records were changed.');
  } finally {
    await client.end();
  }
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing. Configure backend/.env.');
  // Approved decision A1: all guards must pass (flag, local host, *_dev/_test name, exact confirmation, verified backup).
  assertResetAllowed({ env: process.env, argv: process.argv, databaseUrl: process.env.DATABASE_URL });
  const databaseName=getDatabaseName(process.env.DATABASE_URL);
  console.log('KENYA FISCAL COMMAND · FY2013/14 + FY2014/15 BUILD');
  console.log(`Target database: ${describeTarget(process.env.DATABASE_URL)}`);
  const validated=validateBundle();
  const reset=new Client({connectionString:process.env.DATABASE_URL});
  await reset.connect();
  try {
    // Never drop schemas this repository does not own (source, raw_ingest, finance, oversight, qa).
    const foreign=await findForeignSchemas(reset);
    if (foreign.length) throw new Error(`Reset aborted: schemas not owned by this repo exist (${foreign.join(', ')}). They are never dropped. Inspect with 'npm run db:inspect'.`);
    console.log('\nWARNING: dropping and recreating the public schema of the verified-backup target.');
    await reset.query(`
      DROP EXTENSION IF EXISTS postgis CASCADE;
      DROP EXTENSION IF EXISTS pg_trgm CASCADE;
      DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;
      GRANT ALL ON SCHEMA public TO CURRENT_USER;
    `);
  } finally { await reset.end(); }
  runMigrations();
  const client=new Client({connectionString:process.env.DATABASE_URL});
  await client.connect();
  try {
    console.log('\n[2/5] Seeding fiscal years, arms and county reference data…');
    await seedReferenceData(client);
    await client.query('BEGIN');
    try {
      const archive=await loadArchive(client,validated.manifest,validated.sources);
      await seedMacroAndBudget(client);
      await seedPopulation(client);
      await seedAgriculture(client);
      await seedCountySnapshots(client);
      await client.query('COMMIT');
      console.log(`  ✓ Imported ${archive.datasetCount} datasets and ${archive.rowCount.toLocaleString()} source rows.`);
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    console.log('\n[5/5] Verifying the complete database state…');
    const state=await verify(client);
    console.log('\nDATABASE BUILD PASSED');
    console.table({ ...state, by_year: JSON.stringify(state.by_year) });
    console.log('Only clean migrations and this two-year seed were executed; legacy sample/continuity seeds were not run.');
  } finally { await client.end(); }
}
if (process.argv.includes('--verify-only')) {
  verifyOnly().catch((error) => {
    console.error('DATABASE VERIFICATION FAILED');
    console.dir({
      message: error.message,
      code: error.code,
      schema: error.schema,
      table: error.table,
      column: error.column,
      dataType: error.dataType,
      detail: error.detail,
      constraint: error.constraint,
      routine: error.routine
    }, { depth: null });
    console.error(error.stack);
    process.exitCode = 1;
  });
} else if (process.argv.includes('--validate-only')) {
  try {
    const validated = validateBundle();
    console.log('\nDATA VALIDATION PASSED');
    console.log(`Datasets: ${validated.manifest.length}; source register entries: ${validated.sources.length}`);
  } catch (error) {
    console.error('DATABASE BUILD FAILED');
  console.error({
    message: error.message,
    code: error.code,
    schema: error.schema,
    table: error.table,
    column: error.column,
    dataType: error.dataType,
    detail: error.detail,
    constraint: error.constraint
  });
    process.exitCode = 1;
  }
} else {
  main().catch((error) => {
    console.error('\nDATABASE BUILD FAILED');
    console.dir({
      message: error.message,
      code: error.code,
      schema: error.schema,
      table: error.table,
      column: error.column,
      dataType: error.dataType,
      detail: error.detail,
      constraint: error.constraint,
      routine: error.routine
    }, { depth: null });
  
    console.error(error.stack);
    process.exitCode = 1;
  });
}
