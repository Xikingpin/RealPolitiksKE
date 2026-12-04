exports.up = async (pgm) => {
    pgm.sql(`
      -- ============================================================
      -- 015_seed_parliamentary_records.cjs
      -- Populate parliamentary_records for 2013-2027
      -- ============================================================
  
      DO $$
      DECLARE
        fy_record RECORD;
        fy_id BIGINT;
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
  
          -- 2013/14
          IF fy_record.fiscal_year = '2013/14' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2013-09-20', 'NA-2013-001', 'Finance Bill 2013', 'Finance Bill 2013 - Tax Measures', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'Implementation of VAT Act 2013 and new county revenue measures.', 'PARL-2013-001', '{"category": "Legislation"}'),
              (fy_id, 'Senate', 'Committee Report', '2013-11-15', 'SN-2013-001', NULL, 'County Allocation of Revenue Bill 2013', 'Senate Committee on Finance and Budget', 'Commission on Revenue Allocation', 'Adopted', 'Report on equitable share formula for county governments.', 'PARL-2013-002', '{"category": "Devolution"}');
          END IF;
  
          -- 2014/15
          IF fy_record.fiscal_year = '2014/15' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2014-06-12', 'NA-2014-001', 'Finance Bill 2014', 'Finance Bill 2014', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'Tax amendments and appropriation for FY 2014/15.', 'PARL-2014-001', '{"category": "Legislation"}');
          END IF;
  
          -- 2015/16
          IF fy_record.fiscal_year = '2015/16' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2015-06-11', 'NA-2015-001', 'Finance Bill 2015', 'Finance Bill 2015', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'Tax measures and budget appropriation for FY 2015/16.', 'PARL-2015-001', '{"category": "Legislation"}');
          END IF;
  
          -- 2016/17
          IF fy_record.fiscal_year = '2016/17' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2016-06-09', 'NA-2016-001', 'Finance Bill 2016', 'Finance Bill 2016', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'Tax amendments for FY 2016/17.', 'PARL-2016-001', '{"category": "Legislation"}');
          END IF;
  
          -- 2017/18
          IF fy_record.fiscal_year = '2017/18' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2017-06-08', 'NA-2017-001', 'Finance Bill 2017', 'Finance Bill 2017', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'Tax measures and budget for FY 2017/18.', 'PARL-2017-001', '{"category": "Legislation"}'),
              (fy_id, 'Senate', 'Committee Report', '2017-12-15', 'SN-2017-001', NULL, 'Auditor-General Report Review 2016/17', 'Senate Public Accounts Committee', 'Office of the Auditor-General', 'Published', 'Review of audit findings for county governments.', 'PARL-2017-002', '{"category": "Oversight"}');
          END IF;
  
          -- 2018/19
          IF fy_record.fiscal_year = '2018/19' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2018-06-14', 'NA-2018-001', 'Finance Bill 2018', 'Finance Bill 2018', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'Tax measures for FY 2018/19. Big Four Agenda funding.', 'PARL-2018-001', '{"category": "Legislation"}');
          END IF;
  
          -- 2019/20
          IF fy_record.fiscal_year = '2019/20' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2019-06-13', 'NA-2019-001', 'Finance Bill 2019', 'Finance Bill 2019', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'Tax amendments and budget for FY 2019/20.', 'PARL-2019-001', '{"category": "Legislation"}');
          END IF;
  
          -- 2020/21 (COVID-19)
          IF fy_record.fiscal_year = '2020/21' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2020-06-11', 'NA-2020-001', 'Finance Bill 2020', 'Finance Bill 2020', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'Emergency budget measures for COVID-19 response.', 'PARL-2020-001', '{"category": "Legislation"}'),
              (fy_id, 'Senate', 'Committee Report', '2020-09-15', 'SN-2020-001', NULL, 'COVID-19 Response Oversight Report', 'Senate Committee on Health', 'Ministry of Health', 'Published', 'Senate oversight report on COVID-19 response and resource allocation.', 'PARL-2020-002', '{"category": "Oversight"}');
          END IF;
  
          -- 2021/22
          IF fy_record.fiscal_year = '2021/22' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2021-06-10', 'NA-2021-001', 'Finance Bill 2021', 'Finance Bill 2021', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'Post-COVID economic recovery tax measures.', 'PARL-2021-001', '{"category": "Legislation"}');
          END IF;
  
          -- 2022/23
          IF fy_record.fiscal_year = '2022/23' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2022-06-09', 'NA-2022-001', 'Finance Bill 2022', 'Finance Bill 2022', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'New administration budget priorities for FY 2022/23.', 'PARL-2022-001', '{"category": "Legislation"}');
          END IF;
  
          -- 2023/24
          IF fy_record.fiscal_year = '2023/24' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2023-06-15', 'NA-2023-001', 'Finance Bill 2023', 'Finance Bill 2023', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'Tax measures for FY 2023/24. VAT on petroleum products.', 'PARL-2023-001', '{"category": "Legislation"}');
          END IF;
  
          -- 2024/25
          IF fy_record.fiscal_year = '2024/25' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2024-06-13', 'NA-2024-001', 'Finance Bill 2024', 'Finance Bill 2024', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'Budget and tax measures for FY 2024/25.', 'PARL-2024-001', '{"category": "Legislation"}'),
              (fy_id, 'Senate', 'Committee Report', '2024-12-10', 'SN-2024-001', NULL, 'County Audit Report Review 2023/24', 'Senate Public Accounts Committee', 'Office of the Auditor-General', 'Published', 'Senate review of county audit findings and recommendations.', 'PARL-2024-002', '{"category": "Oversight"}');
          END IF;
  
          -- 2025/26
          IF fy_record.fiscal_year = '2025/26' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2025-06-12', 'NA-2025-001', 'Finance Bill 2025', 'Finance Bill 2025', 'Budget and Appropriations Committee', 'National Treasury', 'Passed', 'Budget measures for FY 2025/26. Infrastructure and devolution funding.', 'PARL-2025-001', '{"category": "Legislation"}');
          END IF;
  
          -- 2026/27
          IF fy_record.fiscal_year = '2026/27' THEN
            INSERT INTO parliamentary_records (fiscal_year_id, house, record_type, sitting_date, document_number, bill_number, title, committee, department, status, summary, external_id, metadata)
            VALUES 
              (fy_id, 'National Assembly', 'Bill', '2026-06-11', 'NA-2026-001', 'Finance Bill 2026', 'Finance Bill 2026', 'Budget and Appropriations Committee', 'National Treasury', 'Pending', 'Projected budget and tax measures for FY 2026/27.', 'PARL-2026-001', '{"category": "Legislation"}');
          END IF;
  
        END LOOP;
      END $$;
    `);
  };
  
  exports.down = async (pgm) => {
    pgm.sql(`
      DELETE FROM parliamentary_records WHERE external_id LIKE 'PARL-%';
    `);
  };