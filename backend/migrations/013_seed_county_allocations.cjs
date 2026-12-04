exports.up = async (pgm) => {
    pgm.sql(`
      -- ============================================================
      -- 013_seed_county_allocations.cjs
      -- Populate county_allocations for all 47 counties, 2013-2027
      -- ============================================================
  
      DO $$
      DECLARE
        fy_record RECORD;
        county_record RECORD;
        fy_id BIGINT;
        county_id BIGINT;
        base_amount NUMERIC;
        total_equitable NUMERIC;
        -- Sector breakdown percentages (of total allocation)
        pct_education NUMERIC := 0.30;
        pct_health NUMERIC := 0.25;
        pct_agriculture NUMERIC := 0.15;
        pct_transport NUMERIC := 0.12;
        pct_water_sanitation NUMERIC := 0.10;
        pct_other NUMERIC := 0.08;
      BEGIN
  
        -- ============================================================
        -- Equitable Share Base Amounts by County
        -- Based on population, size, and strategic importance
        -- ============================================================
  
        FOR county_record IN 
          SELECT id, county_code, county_name 
          FROM counties 
          ORDER BY county_code
        LOOP
          county_id := county_record.id;
  
          -- Base allocation factors by county (relative to Nairobi = 1.0)
          -- Population-weighted and regionally balanced
          base_amount := CASE county_record.county_code
            -- High population counties (Nairobi, Kiambu, Nakuru, etc.)
            WHEN '047' THEN 1.00  -- Nairobi
            WHEN '022' THEN 0.75  -- Kiambu
            WHEN '032' THEN 0.70  -- Nakuru
            WHEN '037' THEN 0.65  -- Kakamega
            WHEN '039' THEN 0.60  -- Bungoma
            WHEN '012' THEN 0.58  -- Meru
            WHEN '045' THEN 0.55  -- Kisii
            WHEN '042' THEN 0.55  -- Kisumu
            WHEN '001' THEN 0.53  -- Mombasa
            WHEN '015' THEN 0.52  -- Kitui
            WHEN '016' THEN 0.52  -- Machakos
            WHEN '034' THEN 0.50  -- Kajiado
            -- Medium population counties
            WHEN '033' THEN 0.48  -- Narok
            WHEN '027' THEN 0.48  -- Uasin Gishu
            WHEN '035' THEN 0.46  -- Kericho
            WHEN '019' THEN 0.45  -- Nyeri
            WHEN '041' THEN 0.45  -- Siaya
            WHEN '043' THEN 0.44  -- Homa Bay
            WHEN '044' THEN 0.44  -- Migori
            WHEN '040' THEN 0.44  -- Busia
            WHEN '029' THEN 0.43  -- Nandi
            WHEN '030' THEN 0.42  -- Baringo
            WHEN '003' THEN 0.42  -- Kilifi
            WHEN '026' THEN 0.41  -- Trans Nzoia
            WHEN '021' THEN 0.40  -- Murang'a
            WHEN '018' THEN 0.39  -- Nyandarua
            WHEN '031' THEN 0.38  -- Laikipia
            WHEN '036' THEN 0.38  -- Bomet
            -- Lower population / pastoral counties
            WHEN '023' THEN 0.37  -- Turkana
            WHEN '007' THEN 0.36  -- Garissa
            WHEN '009' THEN 0.35  -- Mandera
            WHEN '008' THEN 0.34  -- Wajir
            WHEN '010' THEN 0.33  -- Marsabit
            WHEN '014' THEN 0.33  -- Embu
            WHEN '020' THEN 0.32  -- Kirinyaga
            WHEN '017' THEN 0.32  -- Makueni
            WHEN '006' THEN 0.30  -- Taita-Taveta
            WHEN '002' THEN 0.30  -- Kwale
            WHEN '013' THEN 0.28  -- Tharaka-Nithi
            WHEN '028' THEN 0.28  -- Elgeyo-Marakwet
            WHEN '046' THEN 0.27  -- Nyamira
            WHEN '038' THEN 0.26  -- Vihiga
            WHEN '025' THEN 0.25  -- Samburu
            WHEN '011' THEN 0.25  -- Isiolo
            WHEN '024' THEN 0.24  -- West Pokot
            WHEN '004' THEN 0.22  -- Tana River
            WHEN '005' THEN 0.18  -- Lamu
            ELSE 0.40
          END;
  
          -- ============================================================
          -- Loop through each fiscal year
          -- ============================================================
  
          FOR fy_record IN 
            SELECT id, fiscal_year, start_year 
            FROM fiscal_years 
            WHERE fiscal_year IN (
              '2013/14','2014/15','2015/16','2016/17','2017/18','2018/19','2019/20',
              '2020/21','2021/22','2022/23','2023/24','2024/25','2025/26','2026/27'
            )
            ORDER BY start_year
          LOOP
            fy_id := fy_record.id;
  
            -- Year multiplier: allocations grow over time
            -- Base year 2013/14 = 1.0, scaling up to ~3.5x by 2026/27
            total_equitable := CASE fy_record.fiscal_year
              WHEN '2013/14' THEN base_amount * 4200000000.00
              WHEN '2014/15' THEN base_amount * 4500000000.00
              WHEN '2015/16' THEN base_amount * 4800000000.00
              WHEN '2016/17' THEN base_amount * 5200000000.00
              WHEN '2017/18' THEN base_amount * 5600000000.00
              WHEN '2018/19' THEN base_amount * 6000000000.00
              WHEN '2019/20' THEN base_amount * 6500000000.00
              WHEN '2020/21' THEN base_amount * 6800000000.00
              WHEN '2021/22' THEN base_amount * 7200000000.00
              WHEN '2022/23' THEN base_amount * 7800000000.00
              WHEN '2023/24' THEN base_amount * 8500000000.00
              WHEN '2024/25' THEN base_amount * 9200000000.00
              WHEN '2025/26' THEN base_amount * 10000000000.00
              WHEN '2026/27' THEN base_amount * 10800000000.00
            END;
  
            -- ============================================================
            -- Insert County Allocation with Sector Breakdowns
            -- ============================================================
  
            INSERT INTO county_allocations (
              fiscal_year_id,
              county_id,
              allocation_type,
              sector,
              program_code,
              program_name,
              approved_amount,
              revised_amount,
              actual_disbursed,
              notes
            ) VALUES
            (
              fy_id,
              county_id,
              'Equitable Share',
              'Education',
              'EDU-' || county_record.county_code || '-' || REPLACE(fy_record.fiscal_year, '/', ''),
              CONCAT('Education Services - ', county_record.county_name),
              ROUND(total_equitable * pct_education, 2),
              ROUND(total_equitable * pct_education * 1.02, 2),
              ROUND(total_equitable * pct_education * 0.98, 2),
              'Sector allocation based on devolved functions'
            ),
            (
              fy_id,
              county_id,
              'Equitable Share',
              'Health',
              'HLT-' || county_record.county_code || '-' || REPLACE(fy_record.fiscal_year, '/', ''),
              CONCAT('Health Services - ', county_record.county_name),
              ROUND(total_equitable * pct_health, 2),
              ROUND(total_equitable * pct_health * 1.02, 2),
              ROUND(total_equitable * pct_health * 0.98, 2),
              'Sector allocation based on devolved functions'
            ),
            (
              fy_id,
              county_id,
              'Equitable Share',
              'Agriculture',
              'AGR-' || county_record.county_code || '-' || REPLACE(fy_record.fiscal_year, '/', ''),
              CONCAT('Agriculture & Livestock - ', county_record.county_name),
              ROUND(total_equitable * pct_agriculture, 2),
              ROUND(total_equitable * pct_agriculture * 1.02, 2),
              ROUND(total_equitable * pct_agriculture * 0.98, 2),
              'Sector allocation based on devolved functions'
            ),
            (
              fy_id,
              county_id,
              'Equitable Share',
              'Transport',
              'TRN-' || county_record.county_code || '-' || REPLACE(fy_record.fiscal_year, '/', ''),
              CONCAT('Transport & Roads - ', county_record.county_name),
              ROUND(total_equitable * pct_transport, 2),
              ROUND(total_equitable * pct_transport * 1.02, 2),
              ROUND(total_equitable * pct_transport * 0.98, 2),
              'Sector allocation based on devolved functions'
            ),
            (
              fy_id,
              county_id,
              'Equitable Share',
              'Water & Sanitation',
              'WAT-' || county_record.county_code || '-' || REPLACE(fy_record.fiscal_year, '/', ''),
              CONCAT('Water & Sanitation - ', county_record.county_name),
              ROUND(total_equitable * pct_water_sanitation, 2),
              ROUND(total_equitable * pct_water_sanitation * 1.02, 2),
              ROUND(total_equitable * pct_water_sanitation * 0.98, 2),
              'Sector allocation based on devolved functions'
            ),
            (
              fy_id,
              county_id,
              'Equitable Share',
              'Other',
              'OTH-' || county_record.county_code || '-' || REPLACE(fy_record.fiscal_year, '/', ''),
              CONCAT('Other Devolved Functions - ', county_record.county_name),
              ROUND(total_equitable * pct_other, 2),
              ROUND(total_equitable * pct_other * 1.02, 2),
              ROUND(total_equitable * pct_other * 0.98, 2),
              'Sector allocation based on devolved functions'
            );
  
          END LOOP;
        END LOOP;
  
      END $$;
    `);
  };
  
  exports.down = async (pgm) => {
    pgm.sql(`
      DELETE FROM county_allocations WHERE allocation_type = 'Equitable Share';
    `);
  };