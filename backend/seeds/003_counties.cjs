const { Client } = require('pg');
require('dotenv').config();

async function seed() {
  console.log('🌱 Seeding 47 counties...');
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    console.log('✅ Connected to database');

    const counties = [
      ["001", "Mombasa", "Mombasa", "Coast"],
      ["002", "Kwale", "Kwale", "Coast"],
      ["003", "Kilifi", "Kilifi", "Coast"],
      ["004", "Tana River", "Hola", "Coast"],
      ["005", "Lamu", "Lamu", "Coast"],
      ["006", "Taita-Taveta", "Mwatate", "Coast"],
      ["007", "Garissa", "Garissa", "North Eastern"],
      ["008", "Wajir", "Wajir", "North Eastern"],
      ["009", "Mandera", "Mandera", "North Eastern"],
      ["010", "Marsabit", "Marsabit", "Eastern"],
      ["011", "Isiolo", "Isiolo", "Eastern"],
      ["012", "Meru", "Meru", "Eastern"],
      ["013", "Tharaka-Nithi", "Kathwana", "Eastern"],
      ["014", "Embu", "Embu", "Eastern"],
      ["015", "Kitui", "Kitui", "Eastern"],
      ["016", "Machakos", "Machakos", "Eastern"],
      ["017", "Makueni", "Wote", "Eastern"],
      ["018", "Nyandarua", "Ol Kalou", "Central"],
      ["019", "Nyeri", "Nyeri", "Central"],
      ["020", "Kirinyaga", "Kerugoya", "Central"],
      ["021", "Murang'a", "Murang'a", "Central"],
      ["022", "Kiambu", "Kiambu", "Central"],
      ["023", "Turkana", "Lodwar", "Rift Valley"],
      ["024", "West Pokot", "Kapenguria", "Rift Valley"],
      ["025", "Samburu", "Maralal", "Rift Valley"],
      ["026", "Trans Nzoia", "Kitale", "Rift Valley"],
      ["027", "Uasin Gishu", "Eldoret", "Rift Valley"],
      ["028", "Elgeyo-Marakwet", "Iten", "Rift Valley"],
      ["029", "Nandi", "Kapsabet", "Rift Valley"],
      ["030", "Baringo", "Kabarnet", "Rift Valley"],
      ["031", "Laikipia", "Nanyuki", "Rift Valley"],
      ["032", "Nakuru", "Nakuru", "Rift Valley"],
      ["033", "Narok", "Narok", "Rift Valley"],
      ["034", "Kajiado", "Kajiado", "Rift Valley"],
      ["035", "Kericho", "Kericho", "Rift Valley"],
      ["036", "Bomet", "Bomet", "Rift Valley"],
      ["037", "Kakamega", "Kakamega", "Western"],
      ["038", "Vihiga", "Vihiga", "Western"],
      ["039", "Bungoma", "Bungoma", "Western"],
      ["040", "Busia", "Busia", "Western"],
      ["041", "Siaya", "Siaya", "Nyanza"],
      ["042", "Kisumu", "Kisumu", "Nyanza"],
      ["043", "Homa Bay", "Homa Bay", "Nyanza"],
      ["044", "Migori", "Migori", "Nyanza"],
      ["045", "Kisii", "Kisii", "Nyanza"],
      ["046", "Nyamira", "Nyamira", "Nyanza"],
      ["047", "Nairobi City", "Nairobi", "Nairobi"]
    ];

    let inserted = 0;
    for (const [code, name, capital, region] of counties) {
      const result = await client.query(
        `
        INSERT INTO counties (county_code, county_name, capital, region)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (county_code) DO NOTHING;
        `,
        [code, name, capital, region]
      );
      if (result.rowCount > 0) inserted++;
    }

    console.log(`✅ Inserted ${inserted} counties (out of 47)`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();