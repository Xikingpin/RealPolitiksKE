#!/bin/bash
set +e
W=/mnt/user-data/outputs/impl/RealPolitiksKE_exposed
OUT=/mnt/user-data/outputs/impl-screens
mkdir -p $OUT; rm -f $OUT/*.png
echo "== 1. postgres =="
apt-get update -qq >/dev/null 2>&1
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq postgresql postgresql-contrib postgis >/dev/null 2>&1
service postgresql start >/dev/null 2>&1; sleep 4
su postgres -c "psql -qc \"ALTER USER postgres PASSWORD 'postgres';\""
su postgres -c "dropdb --if-exists rp_verify"
su postgres -c "createdb rp_verify"
su postgres -c "psql -qd rp_verify -c 'CREATE EXTENSION IF NOT EXISTS postgis;'"
echo "== 2. backend build/seed =="
rm -rf /tmp/app_full; mkdir -p /tmp/app_full
cp -r $W/backend /tmp/app_full/backend; cp -r $W/etl /tmp/app_full/etl
cd /tmp/app_full/backend
echo "DATABASE_URL=postgres://postgres:postgres@localhost:5432/rp_verify" > .env
npm install --no-audit --no-fund >/dev/null 2>&1
npx node-pg-migrate up 2>&1 | grep -E "Migrations complete|rror"
npm run seed:fiscal-years 2>&1 | grep -E "Total fiscal"
npm run seed:arms 2>&1 | grep -E "Inserted"
npm run seed:counties 2>&1 | grep -E "Inserted"
npm run seed:allocations 2>&1 | grep -E "Inserted|already|rror"
node scripts/load_geojson.js 2>&1 | grep -E "Updated"
npm run seed:enrichment 2>&1 | grep -E "✅|✓|❌" | head -20
echo "== 3. backend probes =="
(node src/server.js > /tmp/be.log 2>&1 &); sleep 4
curl -s localhost:5000/health | head -c 100; echo
P() { curl -s "localhost:5000/api/$1" | python3 -c "import json,sys;d=json.load(sys.stdin);print('$2', d.get('success'), len(d['data']) if isinstance(d.get('data'),list) else 'obj')" 2>&1; }
P "county-agriculture/crops/national?crop=maize" "crops/national"
P "county-agriculture/livestock/national?year=2023" "livestock/national"
P "county-agriculture/crops/map?crop=maize&year=2023" "crops/map(regress)"
P "county-agriculture/022/livestock" ":code/livestock(regress)"
P "national-projects?fiscal_year=2024/25" "national-projects"
P "macro/indicators/INFLATION/history" "macro INFLATION (fixed code)"
P "macro/indicators/INFLATION_AVG/history" "macro INFLATION_AVG (old code)"
echo "== 4. frontend build =="
cp -r $W/frontend /tmp/app_full/frontend; cd /tmp/app_full/frontend
npm install --no-audit --no-fund >/dev/null 2>&1
npx vite build 2>&1 | grep -E "modules transformed|built in|rror"
(npx vite preview --port 4173 --host 127.0.0.1 > /tmp/fe.log 2>&1 &); sleep 4
echo "== 5. screenshots =="
cat > /tmp/shots.js << 'EOJ'
const { chromium } = require('playwright');
const OUT = '/mnt/user-data/outputs/impl-screens';
const errors = [];
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !/tile\.openstreetmap|ERR_|Failed to load resource/.test(t)) errors.push('console: ' + t); });
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3500);
  const tabs = ['Overview','Economy','National Budget','Government','Parliament','Counties','Agriculture','Mining & Energy','National Projects','Gazette'];
  const slug = (t) => t.toLowerCase().replace(/[^a-z]+/g, '-');
  for (const [i, t] of tabs.entries()) {
    try {
      await page.locator('.nav-rail .command-nav-item', { hasText: t }).first().click({ timeout: 4000 });
      await page.waitForTimeout(2200);
      await page.screenshot({ path: `${OUT}/${String(i + 1).padStart(2, '0')}-${slug(t)}.png` });
      console.log('shot', t);
    } catch (e) { errors.push('tab ' + t + ': ' + e.message.split('\n')[0]); }
  }
  // fiscal-year selector
  try {
    await page.locator('.fy-trigger').click({ timeout: 4000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/20-fiscal-year-selector.png` });
    await page.locator('.fy-cell', { hasText: '2024/25' }).first().click();
    await page.waitForTimeout(2500);
    console.log('fy selected');
    await page.locator('.nav-rail .command-nav-item', { hasText: 'National Projects' }).first().click();
    await page.waitForTimeout(2200);
    await page.screenshot({ path: `${OUT}/21-national-projects-fy2024-25.png` });
    await page.locator('.nav-rail .command-nav-item', { hasText: 'Economy' }).first().click();
    await page.waitForTimeout(2200);
    await page.screenshot({ path: `${OUT}/22-economy-fy2024-25.png` });
    await page.locator('.nav-rail .command-nav-item', { hasText: 'Agriculture' }).first().click();
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}/23-agriculture-fy2024-25.png` });
  } catch (e) { errors.push('fy flow: ' + e.message.split('\n')[0]); }
  // county dossier via command palette
  try {
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(400);
    await page.keyboard.type('Nairobi');
    await page.waitForTimeout(400);
    await page.locator('.command-palette-item', { hasText: 'Nairobi' }).first().click();
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${OUT}/30-county-dossier.png` });
    await page.locator('.dossier-tab', { hasText: 'Economy' }).first().click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/31-county-dossier-economy.png` });
  } catch (e) { errors.push('dossier flow: ' + e.message.split('\n')[0]); }
  // mobile
  try {
    const m = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mp = await m.newPage();
    await mp.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await mp.waitForTimeout(3500);
    await mp.screenshot({ path: `${OUT}/40-mobile-overview.png` });
    await mp.locator('.fy-trigger').click({ timeout: 4000 });
    await mp.waitForTimeout(500);
    await mp.screenshot({ path: `${OUT}/41-mobile-fy-selector.png` });
  } catch (e) { errors.push('mobile: ' + e.message.split('\n')[0]); }
  console.log('ERRORS:', JSON.stringify(errors, null, 1));
  await browser.close();
})();
EOJ
export NODE_PATH=$(npm root -g)
node /tmp/shots.js 2>&1 | tail -30
ls $OUT | wc -l
