exports.up = async (pgm) => {
    pgm.sql(`
      -- ============================================================
      -- 014_seed_treasury_gazette.cjs
      -- Populate treasury_gazette with fiscal events for 2013-2027
      -- ============================================================
  
      DO $$
      DECLARE
        fy_record RECORD;
        fy_id BIGINT;
        gazette_id INTEGER := 0;
      BEGIN
  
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
          gazette_id := gazette_id + 1;
  
          -- Each year gets 2-3 gazette entries
          -- 2013/14
          IF fy_record.fiscal_year = '2013/14' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2013-001', 'Budget Statement', '2013-06-13', '2013-07-01', 'FY 2013/14 Budget Statement', 'The National Treasury', 'First budget under the 2010 Constitution. Total expenditure KES 1.89 Trillion. County governments receive KES 190 Billion.', NULL, '{"category": "Budget", "priority": "High"}'),
              (fy_id, 'GAZ-2013-002', 'Finance Act', '2013-09-20', '2013-09-20', 'Finance Act 2013', 'The National Treasury', 'Implementation of tax measures including VAT Act 2013. New tax regime for county governments.', NULL, '{"category": "Legislation", "priority": "Medium"}');
          END IF;
  
          -- 2014/15
          IF fy_record.fiscal_year = '2014/15' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2014-001', 'Budget Statement', '2014-06-12', '2014-07-01', 'FY 2014/15 Budget Statement', 'The National Treasury', 'Total expenditure KES 2.05 Trillion. County governments receive KES 210 Billion. Introduction of the "Mwananchi" social protection program.', NULL, '{"category": "Budget", "priority": "High"}');
          END IF;
  
          -- 2015/16
          IF fy_record.fiscal_year = '2015/16' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2015-001', 'Budget Statement', '2015-06-11', '2015-07-01', 'FY 2015/16 Budget Statement', 'The National Treasury', 'Total expenditure KES 2.18 Trillion. Focus on infrastructure development and education. County governments receive KES 230 Billion.', NULL, '{"category": "Budget", "priority": "High"}');
          END IF;
  
          -- 2016/17
          IF fy_record.fiscal_year = '2016/17' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2016-001', 'Budget Statement', '2016-06-09', '2016-07-01', 'FY 2016/17 Budget Statement', 'The National Treasury', 'Total expenditure KES 2.30 Trillion. Devolution deepened with county governments receiving KES 260 Billion.', NULL, '{"category": "Budget", "priority": "High"}');
          END IF;
  
          -- 2017/18
          IF fy_record.fiscal_year = '2017/18' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2017-001', 'Budget Statement', '2017-06-08', '2017-07-01', 'FY 2017/18 Budget Statement', 'The National Treasury', 'Total expenditure KES 2.42 Trillion. County governments receive KES 300 Billion. Post-election economic stabilization program.', NULL, '{"category": "Budget", "priority": "High"}'),
              (fy_id, 'GAZ-2017-002', 'Audit Report', '2017-12-15', '2017-12-15', 'Auditor-General Annual Report 2016/17', 'Office of the Auditor-General', 'Irregular expenditure of KES 15 Billion identified across government entities.', NULL, '{"category": "Audit", "priority": "High"}');
          END IF;
  
          -- 2018/19
          IF fy_record.fiscal_year = '2018/19' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2018-001', 'Budget Statement', '2018-06-14', '2018-07-01', 'FY 2018/19 Budget Statement', 'The National Treasury', 'Total expenditure KES 2.55 Trillion. County governments receive KES 340 Billion. "Big Four Agenda" announced.', NULL, '{"category": "Budget", "priority": "High"}');
          END IF;
  
          -- 2019/20
          IF fy_record.fiscal_year = '2019/20' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2019-001', 'Budget Statement', '2019-06-13', '2019-07-01', 'FY 2019/20 Budget Statement', 'The National Treasury', 'Total expenditure KES 2.70 Trillion. County governments receive KES 370 Billion. Universal Health Coverage pilot launched.', NULL, '{"category": "Budget", "priority": "High"}'),
              (fy_id, 'GAZ-2019-002', 'Policy', '2019-10-01', '2019-10-01', 'Fiscal Consolidation Strategy', 'The National Treasury', 'Medium-Term Fiscal Consolidation Strategy to reduce fiscal deficit to 5.5% by 2022.', NULL, '{"category": "Policy", "priority": "Medium"}');
          END IF;
  
          -- 2020/21 (COVID-19)
          IF fy_record.fiscal_year = '2020/21' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2020-001', 'Emergency Budget', '2020-06-11', '2020-07-01', 'FY 2020/21 Emergency Budget', 'The National Treasury', 'COVID-19 impact budget. Total expenditure KES 2.50 Trillion. Economic recovery stimulus package of KES 150 Billion.', NULL, '{"category": "Budget", "priority": "Critical"}'),
              (fy_id, 'GAZ-2020-002', 'Policy', '2020-09-15', '2020-09-15', 'COVID-19 Economic Response Plan', 'The National Treasury', 'Tax relief measures, SME support, and cash transfers for vulnerable populations.', NULL, '{"category": "Economy", "priority": "High"}'),
              (fy_id, 'GAZ-2020-003', 'Audit Report', '2021-03-20', '2021-03-20', 'COVID-19 Emergency Funds Audit', 'Office of the Auditor-General', 'KES 35 Billion of COVID-19 funds flagged for further investigation.', NULL, '{"category": "Audit", "priority": "Critical"}');
          END IF;
  
          -- 2021/22
          IF fy_record.fiscal_year = '2021/22' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2021-001', 'Budget Statement', '2021-06-10', '2021-07-01', 'FY 2021/22 Budget Statement', 'The National Treasury', 'Total expenditure KES 2.90 Trillion. County governments receive KES 430 Billion. Post-COVID recovery budget.', NULL, '{"category": "Budget", "priority": "High"}');
          END IF;
  
          -- 2022/23
          IF fy_record.fiscal_year = '2022/23' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2022-001', 'Budget Statement', '2022-06-09', '2022-07-01', 'FY 2022/23 Budget Statement', 'The National Treasury', 'Total expenditure KES 3.10 Trillion. County governments receive KES 470 Billion. New administration budget priorities.', NULL, '{"category": "Budget", "priority": "High"}');
          END IF;
  
          -- 2023/24
          IF fy_record.fiscal_year = '2023/24' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2023-001', 'Budget Statement', '2023-06-15', '2023-07-01', 'FY 2023/24 Budget Statement', 'The National Treasury', 'Total expenditure KES 3.70 Trillion. County governments receive KES 520 Billion. "Bottom-Up" economic model announced.', NULL, '{"category": "Budget", "priority": "High"}'),
              (fy_id, 'GAZ-2023-002', 'Finance Act', '2023-09-25', '2023-09-25', 'Finance Act 2023', 'The National Treasury', 'New tax measures including increased VAT on petroleum products.', NULL, '{"category": "Legislation", "priority": "Medium"}');
          END IF;
  
          -- 2024/25
          IF fy_record.fiscal_year = '2024/25' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2024-001', 'Budget Statement', '2024-06-13', '2024-07-01', 'FY 2024/25 Budget Statement', 'The National Treasury', 'Total expenditure KES 3.92 Trillion. County governments receive KES 550 Billion. Focus on agricultural transformation.', NULL, '{"category": "Budget", "priority": "High"}'),
              (fy_id, 'GAZ-2024-002', 'Audit Report', '2024-12-10', '2024-12-10', 'Auditor-General Annual Report 2023/24', 'Office of the Auditor-General', 'KES 25 Billion in questionable expenditures identified at county level.', NULL, '{"category": "Audit", "priority": "High"}');
          END IF;
  
          -- 2025/26
          IF fy_record.fiscal_year = '2025/26' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2025-001', 'Budget Statement', '2025-06-12', '2025-07-01', 'FY 2025/26 Budget Statement', 'The National Treasury', 'Total expenditure KES 4.53 Trillion. County governments receive KES 600 Billion. Major infrastructure push.', NULL, '{"category": "Budget", "priority": "High"}'),
              (fy_id, 'GAZ-2025-002', 'Policy', '2025-09-01', '2025-09-01', 'Debt Management Strategy', 'The National Treasury', 'Revised debt management strategy to address rising public debt.', NULL, '{"category": "Policy", "priority": "Medium"}');
          END IF;
  
          -- 2026/27 (Projections)
          IF fy_record.fiscal_year = '2026/27' THEN
            INSERT INTO treasury_gazette (fiscal_year_id, gazette_number, gazette_type, publication_date, effective_date, title, ministry, summary, source_url, metadata)
            VALUES 
              (fy_id, 'GAZ-2026-001', 'Budget Statement', '2026-06-11', '2026-07-01', 'FY 2026/27 Budget Statement', 'The National Treasury', 'Total expenditure KES 4.80 Trillion. County governments receive KES 650 Billion. Projected fiscal deficit reduction.', NULL, '{"category": "Budget", "priority": "High"}');
          END IF;
  
        END LOOP;
      END $$;
    `);
  };
  
  exports.down = async (pgm) => {
    pgm.sql(`
      DELETE FROM treasury_gazette WHERE gazette_number LIKE 'GAZ-%';
    `);
  };