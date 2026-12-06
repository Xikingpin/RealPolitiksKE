const { Client } = require('pg');
require('dotenv').config();

// Full app timeline: FY2013/14 (start_year 2013) through FY2026/27 (end_year 2027).
const YEAR_MIN = 2013;
const YEAR_MAX = 2027;

/**
 * Linear interpolation between two known (year, value) anchor points.
 */
function interpolate(y0, v0, y1, v1, y) {
  if (y1 === y0) return v0;
  return v0 + (v1 - v0) * ((y - y0) / (y1 - y0));
}

/**
 * CAGR-based extrapolation beyond the known range, using the growth rate
 * between the two nearest real anchor points (or flat if that isn't safe:
 * negative/zero base values, or only one anchor point exists).
 */
function extrapolateTrend(anchorYear, anchorValue, growthRate, targetYear) {
  const periods = targetYear - anchorYear;
  return anchorValue * Math.pow(1 + growthRate, periods);
}

function computeGrowthRate(points) {
  if (points.length < 2) return 0;
  const [y0, v0] = points[0];
  const [y1, v1] = points[points.length - 1];
  if (v0 <= 0 || y1 === y0) return 0;
  return Math.pow(v1 / v0, 1 / (y1 - y0)) - 1;
}

/**
 * Given known real (year, value) points for one series, return a value for
 * every year in [YEAR_MIN, YEAR_MAX] that doesn't already have a real point:
 * linear interpolation strictly between the earliest and latest known years,
 * and either trend (CAGR) or flat carry-forward/back outside that range,
 * per the `extrapolate` setting.
 */
function fillSeries(points, extrapolate) {
  const sorted = [...points].sort((a, b) => a[0] - b[0]);
  const known = new Map(sorted);
  const minY = sorted[0][0];
  const maxY = sorted[sorted.length - 1][0];
  const growthRate = extrapolate === 'trend' ? computeGrowthRate(sorted) : 0;

  const filled = [];
  for (let y = YEAR_MIN; y <= YEAR_MAX; y++) {
    if (known.has(y)) continue; // real data wins, never touched here
    let value;
    if (y < minY) {
      value = extrapolate === 'trend'
        ? extrapolateTrend(minY, known.get(minY), growthRate, y)
        : known.get(minY);
    } else if (y > maxY) {
      value = extrapolate === 'trend'
        ? extrapolateTrend(maxY, known.get(maxY), growthRate, y)
        : known.get(maxY);
    } else {
      // strictly between two known points -> linear interpolation, always
      let lo = sorted[0], hi = sorted[sorted.length - 1];
      for (let i = 0; i < sorted.length - 1; i++) {
        if (sorted[i][0] <= y && y <= sorted[i + 1][0]) { lo = sorted[i]; hi = sorted[i + 1]; break; }
      }
      value = interpolate(lo[0], lo[1], hi[0], hi[1], y);
    }
    filled.push([y, value]);
  }
  return filled;
}

// ---------------------------------------------------------------------------
// Per-table configuration. valueCols are filled independently via fillSeries.
// staticCols are copied unchanged from the nearest real neighbour (for things
// like land area that don't meaningfully change year to year).
// ---------------------------------------------------------------------------
const NUMERIC_TABLES = [
  {
    table: 'county_population', partitionCols: [], yearCol: 'data_year',
    valueCols: ['population'], staticCols: ['land_area_sq_km', 'population_density'],
    extrapolate: 'trend', roundInt: ['population'],
  },
  {
    table: 'county_gdp', partitionCols: ['price_basis'], yearCol: 'data_year',
    valueCols: ['gcp_ksh_million'], staticCols: [], extrapolate: 'trend',
  },
  {
    table: 'county_gdp_per_capita', partitionCols: [], yearCol: 'data_year',
    valueCols: ['gcp_per_capita_ksh'], staticCols: [], extrapolate: 'trend',
  },
  {
    table: 'county_poverty', partitionCols: [], yearCol: 'data_year',
    valueCols: ['poverty_rate_pct'], staticCols: [], extrapolate: 'flat',
  },
  {
    table: 'county_working_population', partitionCols: [], yearCol: 'data_year',
    valueCols: ['male', 'female', 'total'], staticCols: [], extrapolate: 'flat', roundInt: ['male', 'female', 'total'],
  },
  {
    table: 'county_gva_by_activity', partitionCols: ['activity'], yearCol: 'data_year',
    valueCols: ['value_ksh_million'], staticCols: [], extrapolate: 'flat',
  },
  {
    table: 'county_crop_production', partitionCols: ['crop'], yearCol: 'data_year',
    valueCols: ['area_ha', 'production_tonnes'], staticCols: [], extrapolate: 'flat',
  },
];

// Single-snapshot-year JSONB tables: no numeric trend to compute, just clone
// the one real row we have across every year with no data.
const CLONE_TABLES = [
  { table: 'county_health_facilities', partitionCols: [], yearCol: 'data_year',
    cloneCols: ['total_facilities', 'category_breakdown', 'beds', 'cots'] },
  { table: 'county_livestock', partitionCols: ['species_group'], yearCol: 'data_year',
    cloneCols: ['metrics'] },
];

async function fillNumericTable(client, cfg) {
  const cols = ['county_id', ...cfg.partitionCols, cfg.yearCol, ...cfg.valueCols, ...cfg.staticCols];
  const { rows } = await client.query(
    `SELECT ${cols.join(', ')} FROM ${cfg.table} WHERE is_estimated = FALSE`
  );

  const groups = new Map();
  for (const row of rows) {
    const key = JSON.stringify([row.county_id, ...cfg.partitionCols.map((c) => row[c])]);
    if (!groups.has(key)) groups.set(key, { meta: row, points: {} });
    for (const vc of cfg.valueCols) {
      if (!groups.get(key).points[vc]) groups.get(key).points[vc] = [];
      if (row[vc] != null) groups.get(key).points[vc].push([row[cfg.yearCol], Number(row[vc])]);
    }
  }

  let inserted = 0;
  for (const [, { meta, points }] of groups) {
    const filledByCol = {};
    for (const vc of cfg.valueCols) {
      if (!points[vc] || points[vc].length === 0) continue;
      filledByCol[vc] = new Map(fillSeries(points[vc], cfg.extrapolate));
    }
    const allYears = new Set();
    for (const vc of cfg.valueCols) for (const y of (filledByCol[vc] ? filledByCol[vc].keys() : [])) allYears.add(y);

    for (const year of allYears) {
      const insertCols = ['county_id', ...cfg.partitionCols, cfg.yearCol, ...cfg.valueCols, ...cfg.staticCols, 'is_estimated'];
      const values = [
        meta.county_id,
        ...cfg.partitionCols.map((c) => meta[c]),
        year,
        ...cfg.valueCols.map((vc) => {
          const v = filledByCol[vc] ? filledByCol[vc].get(year) : null;
          if (v == null) return null;
          return cfg.roundInt && cfg.roundInt.includes(vc) ? Math.round(v) : Math.round(v * 100) / 100;
        }),
        ...cfg.staticCols.map((sc) => meta[sc]),
        true,
      ];
      const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
      const conflictCols = ['county_id', ...cfg.partitionCols, cfg.yearCol];
      const sql = `INSERT INTO ${cfg.table} (${insertCols.join(', ')}) VALUES (${placeholders})
                   ON CONFLICT (${conflictCols.join(', ')}) DO NOTHING`;
      const result = await client.query(sql, values);
      inserted += result.rowCount;
    }
  }
  return inserted;
}

async function cloneTable(client, cfg) {
  const cols = ['county_id', ...cfg.partitionCols, cfg.yearCol, ...cfg.cloneCols];
  const { rows } = await client.query(`SELECT ${cols.join(', ')} FROM ${cfg.table} WHERE is_estimated = FALSE`);
  let inserted = 0;
  for (const row of rows) {
    for (let year = YEAR_MIN; year <= YEAR_MAX; year++) {
      if (year === row[cfg.yearCol]) continue;
      const insertCols = ['county_id', ...cfg.partitionCols, cfg.yearCol, ...cfg.cloneCols, 'is_estimated'];
      const values = [row.county_id, ...cfg.partitionCols.map((c) => row[c]), year,
                       ...cfg.cloneCols.map((c) => row[c]), true];
      const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
      const conflictCols = ['county_id', ...cfg.partitionCols, cfg.yearCol];
      const result = await client.query(
        `INSERT INTO ${cfg.table} (${insertCols.join(', ')}) VALUES (${placeholders})
         ON CONFLICT (${conflictCols.join(', ')}) DO NOTHING`,
        values
      );
      inserted += result.rowCount;
    }
  }
  return inserted;
}

async function run() {
  console.log(`🧩 Generating continuity filler for ${YEAR_MIN}-${YEAR_MAX} (never overwrites real data)...`);
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    for (const cfg of NUMERIC_TABLES) {
      const n = await fillNumericTable(client, cfg);
      console.log(`  ✓ ${cfg.table}: ${n} filler rows inserted (extrapolation: ${cfg.extrapolate})`);
    }
    for (const cfg of CLONE_TABLES) {
      const n = await cloneTable(client, cfg);
      console.log(`  ✓ ${cfg.table}: ${n} filler rows inserted (flat clone of the one real year)`);
    }
    console.log('Done. Every filler row has is_estimated = TRUE — when real data for that');
    console.log('year lands, re-run the real-data seed script for that table; it always wins.');
  } catch (error) {
    console.error('❌ Error generating continuity filler:', error.message, error.stack);
    process.exit(1);
  } finally {
    await client.end();
  }
}

run();
