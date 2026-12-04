require('dotenv').config();
const fs = require('fs').promises;
const path = require('path');
const { fileURLToPath } = require('url');

const RAW_BASE = 'https://raw.githubusercontent.com/Mondieki/kenya-counties-subcounties/master/coordinates';
const OUT_DIR = path.resolve(__dirname, '../../../data/reference/counties');

const counties = [
  ['001','mombasa'],['002','kwale'],['003','kilifi'],['004','tana-river'],['005','lamu'],
  ['006','taita-taveta'],['007','garissa'],['008','wajir'],['009','mandera'],['010','marsabit'],
  ['011','isiolo'],['012','meru'],['013','tharaka-nithi'],['014','embu'],['015','kitui'],
  ['016','machakos'],['017','makueni'],['018','nyandarua'],['019','nyeri'],['020','kirinyaga'],
  ['021','muranga'],['022','kiambu'],['023','turkana'],['024','west-pokot'],['025','samburu'],
  ['026','trans-nzoia'],['027','uasin-gishu'],['028','elgeyo-marakwet'],['029','nandi'],['030','baringo'],
  ['031','laikipia'],['032','nakuru'],['033','narok'],['034','kajiado'],['035','kericho'],
  ['036','bomet'],['037','kakamega'],['038','vihiga'],['039','bungoma'],['040','busia'],
  ['041','siaya'],['042','kisumu'],['043','homabay'],['044','migori'],['045','kisii'],
  ['046','nyamira'],['047','nairobi'],
];

(async () => {
  try {
    await fs.mkdir(OUT_DIR, { recursive: true });

    for (const [code, slug] of counties) {
      const response = await fetch(`${RAW_BASE}/${slug}.json`);
      if (!response.ok) {
        throw new Error(`Failed to download ${slug}: ${response.status} ${response.statusText}`);
      }
      const payload = await response.json();
      payload.code = Number(code);
      payload.source = RAW_BASE;
      await fs.writeFile(
        path.join(OUT_DIR, `${slug}.json`),
        JSON.stringify(payload, null, 2),
        'utf8'
      );
      console.log(`Downloaded ${code} ${slug}`);
    }

    console.log(`✅ Downloaded ${counties.length} county coordinate files.`);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
})();