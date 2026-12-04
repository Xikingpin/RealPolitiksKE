import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pool, { query } from '../src/config/database.js';  // ← FIXED: pool is default, query is named

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Path to the GeoJSON files – adjust if needed
// From backend/scripts/, go up two levels to project root, then into etl/data/reference/counties
const referenceDir = path.resolve(__dirname, '../../etl/data/reference/counties');

// Alternative if files are in backend/etl/...:
// const referenceDir = path.resolve(__dirname, '../etl/data/reference/counties');

function normalizeCode(raw) {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= 47 ? String(n).padStart(3, '0') : null;
}

async function main() {
  console.log('🌍 Loading county boundaries from GeoJSON...');
  console.log(`📁 Looking for files in: ${referenceDir}`);

  // Check if directory exists
  try {
    await fs.access(referenceDir);
  } catch {
    throw new Error(`❌ Directory not found: ${referenceDir}\n   Please ensure the GeoJSON files are downloaded.`);
  }

  const entries = await fs.readdir(referenceDir, { withFileTypes: true });
  const jsonFiles = entries.filter(e => e.isFile() && e.name.endsWith('.json'));

  if (!jsonFiles.length) {
    throw new Error(`❌ No county coordinate JSON files found in ${referenceDir}`);
  }

  console.log(`📁 Found ${jsonFiles.length} GeoJSON files`);

  let updated = 0;
  let skipped = 0;

  for (const entry of jsonFiles) {
    const filePath = path.join(referenceDir, entry.name);
    
    try {
      const fileContent = await fs.readFile(filePath, 'utf8');
      const payload = JSON.parse(fileContent);

      // Extract geometry – handle different GeoJSON structures
      let geometry = payload?.geometries || payload?.geometry || payload;

      // Handle FeatureCollection
      if (geometry.type === 'FeatureCollection' && geometry.features?.length > 0) {
        geometry = geometry.features[0].geometry;
      }
      // Handle Feature
      else if (geometry.type === 'Feature') {
        geometry = geometry.geometry;
      }

      // Extract county code from payload or filename
      const codeFromPayload = payload?.code ?? payload?.properties?.code ?? payload?.properties?.COUNTY_CODE;
      const codeFromFilename = entry.name.match(/^(\d+)/)?.[1];
      const code = normalizeCode(codeFromPayload ?? codeFromFilename);

      if (!geometry || (geometry.type !== 'MultiPolygon' && geometry.type !== 'Polygon')) {
        console.warn(`⚠️ Skipping ${entry.name}: no valid Polygon/MultiPolygon geometry found.`);
        skipped++;
        continue;
      }

      if (!code) {
        console.warn(`⚠️ Skipping ${entry.name}: could not determine county code.`);
        skipped++;
        continue;
      }

      // Convert Polygon to MultiPolygon if needed (PostGIS expects MultiPolygon)
      let geomToInsert = geometry;
      if (geometry.type === 'Polygon') {
        geomToInsert = {
          type: 'MultiPolygon',
          coordinates: [geometry.coordinates]
        };
      }

      // Update the database
      await query(
        `
        UPDATE counties
        SET boundary = ST_SetSRID(ST_GeomFromGeoJSON($1), 4326),
            updated_at = CURRENT_TIMESTAMP
        WHERE county_code = $2;
        `,
        [JSON.stringify(geomToInsert), code]
      );

      updated++;
      console.log(`✅ Loaded: ${entry.name} (${code})`);
    } catch (err) {
      console.error(`❌ Error processing ${entry.name}:`, err.message);
      skipped++;
    }
  }

  console.log(`\n✅ Updated ${updated} county geometries successfully.`);
  if (skipped > 0) {
    console.log(`⚠️ Skipped ${skipped} files.`);
  }
}

main()
  .catch((error) => {
    console.error('❌ Fatal error:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });