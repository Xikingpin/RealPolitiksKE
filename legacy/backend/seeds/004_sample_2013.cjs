const { Client } = require('pg');
require('dotenv').config();

async function seed() {
  console.log('🌱 Seeding sample 2013 data...');
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    console.log('✅ Connected to database');

    const sql = `
      DO $$
      DECLARE
        v_fy BIGINT;
        v_mombasa BIGINT;
        v_nairobi BIGINT;
        v_nakuru BIGINT;
      BEGIN
  
        SELECT id INTO v_fy
        FROM fiscal_years
        WHERE fiscal_year = '2013/14';
  
        SELECT id INTO v_mombasa
        FROM counties
        WHERE county_code = '001';
  
        SELECT id INTO v_nairobi
        FROM counties
        WHERE county_code = '047';
  
        SELECT id INTO v_nakuru
        FROM counties
        WHERE county_code = '032';
  
        -- Insert national budget
        INSERT INTO national_budget (
          fiscal_year_id,
          budget_estimate,
          supplementary_estimate,
          revised_estimate,
          actual_expenditure,
          recurrent_expenditure,
          development_expenditure,
          debt_service,
          county_transfers,
          revenue_forecast,
          revenue_actual,
          fiscal_deficit,
          financing_domestic,
          financing_external,
          public_debt,
          notes
        )
        VALUES (
          v_fy,
          1640000000000.00,
          60000000000.00,
          1700000000000.00,
          1625000000000.00,
          980000000000.00,
          545000000000.00,
          280000000000.00,
          80000000000.00,
          1050000000000.00,
          1010000000000.00,
          590000000000.00,
          330000000000.00,
          260000000000.00,
          1800000000000.00,
          'Illustrative development seed.'
        );
  
        -- Insert macro data
        INSERT INTO macro_data (
          fiscal_year_id,
          indicator_code,
          indicator_name,
          observation_date,
          period_start,
          period_end,
          value_numeric,
          unit,
          source_name
        )
        VALUES
        (
          v_fy,
          'GDP_GROWTH',
          'Real GDP Growth',
          '2014-06-30',
          '2013-07-01',
          '2014-06-30',
          5.80,
          'percent',
          'Illustrative development seed'
        ),
        (
          v_fy,
          'INFLATION',
          'Average Inflation',
          '2014-06-30',
          '2013-07-01',
          '2014-06-30',
          6.90,
          'percent',
          'Illustrative development seed'
        );
  
        -- Insert county allocations
        INSERT INTO county_allocations (
          fiscal_year_id,
          county_id,
          allocation_type,
          sector,
          program_code,
          program_name,
          approved_amount,
          revised_amount,
          actual_disbursed
        )
        VALUES
        (
          v_fy,
          v_mombasa,
          'Equitable Share',
          'Intergovernmental Transfers',
          'EQSH-001',
          'County Equitable Share',
          4200000000.00,
          4200000000.00,
          4150000000.00
        ),
        (
          v_fy,
          v_nairobi,
          'Equitable Share',
          'Intergovernmental Transfers',
          'EQSH-047',
          'County Equitable Share',
          6000000000.00,
          6100000000.00,
          6000000000.00
        ),
        (
          v_fy,
          v_nakuru,
          'Equitable Share',
          'Intergovernmental Transfers',
          'EQSH-032',
          'County Equitable Share',
          4700000000.00,
          4700000000.00,
          4650000000.00
        );
  
        -- Insert Treasury Gazette
        INSERT INTO treasury_gazette (
          fiscal_year_id,
          gazette_number,
          gazette_type,
          publication_date,
          effective_date,
          title,
          ministry,
          summary,
          source_url,
          metadata
        )
        VALUES (
          v_fy,
          'DEV-2013-001',
          'Treasury Notice',
          '2013-09-20',
          '2013-09-20',
          'Development Treasury Gazette Record',
          'The National Treasury',
          'Illustrative development record.',
          NULL,
          '{"illustrative": true}'
        );
  
        -- Insert Parliamentary record
        INSERT INTO parliamentary_records (
          fiscal_year_id,
          house,
          record_type,
          sitting_date,
          document_number,
          bill_number,
          title,
          committee,
          status,
          summary,
          external_id,
          metadata
        )
        VALUES (
          v_fy,
          'National Assembly',
          'Bill',
          '2013-09-25',
          'DEV-NA-001',
          'DEV-BILL-001',
          'Illustrative Fiscal Bill',
          'Budget and Appropriations Committee',
          'Development',
          'Illustrative development record.',
          'DEV-PARL-2013-001',
          '{"illustrative": true}'
        );
  
        -- Insert Defense data
        INSERT INTO defense_data (
          fiscal_year_id,
          budget_allocation,
          supplementary_allocation,
          revised_estimate,
          actual_expenditure,
          personnel_cost,
          operations_maintenance,
          development_expenditure,
          procurement_expenditure,
          active_duty_personnel,
          civilian_personnel,
          source_name,
          notes
        )
        VALUES (
          v_fy,
          95000000000.00,
          5000000000.00,
          100000000000.00,
          96500000000.00,
          35000000000.00,
          20000000000.00,
          15000000000.00,
          26000000000.00,
          24000,
          5000,
          'Illustrative development seed',
          'Not official historical data.'
        );
  
      END $$;
    `;

    await client.query(sql);
    console.log('✅ Sample 2013 data seeded successfully!');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();