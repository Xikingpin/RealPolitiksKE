exports.up = async (pgm) => {
  pgm.sql(`
    -- ============================================================
    -- 011_insert_full_data.cjs
    -- Insert macro and budget data for 2013–2027
    -- Uses WHERE NOT EXISTS for macro_data, ON CONFLICT for budget
    -- ============================================================

    -- ============================================================
    -- Ensure fiscal_years is populated before this migration runs.
    -- Previously this migration assumed seeds/001_fiscal_years had
    -- already been run out-of-band, which is not guaranteed on a
    -- fresh 'npm run migrate' — causing every INSERT below to fail
    -- with a NULL fiscal_year_id. Made self-sufficient instead.
    -- ============================================================
    INSERT INTO fiscal_years (fiscal_year, start_year, end_year, start_date, end_date, is_estimated, is_current)
    SELECT
      y || '/' || LPAD(((y + 1) % 100)::TEXT, 2, '0'),
      y,
      y + 1,
      (y || '-07-01')::DATE,
      ((y + 1) || '-06-30')::DATE,
      y >= 2025,
      y = 2026
    FROM generate_series(2013, 2026) AS y
    ON CONFLICT (fiscal_year) DO NOTHING;

    DO $$
    DECLARE
      fy_id BIGINT;
    BEGIN

      -- ============================================================
      -- MACRO DATA (GDP Growth, Inflation, Population)
      -- Using WHERE NOT EXISTS to avoid duplicates
      -- ============================================================

      -- 2013/14
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2013/14';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2014-06-30', '2013-07-01', '2014-06-30', 5.80, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2014-06-30', '2013-07-01', '2014-06-30', 6.90, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2014-06-30', '2013-07-01', '2014-06-30', 43500000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2014/15
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2014/15';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2015-06-30', '2014-07-01', '2015-06-30', 5.60, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2015-06-30', '2014-07-01', '2015-06-30', 6.30, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2015-06-30', '2014-07-01', '2015-06-30', 44100000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2015/16
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2015/16';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2016-06-30', '2015-07-01', '2016-06-30', 5.20, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2016-06-30', '2015-07-01', '2016-06-30', 6.10, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2016-06-30', '2015-07-01', '2016-06-30', 44700000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2016/17
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2016/17';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2017-06-30', '2016-07-01', '2017-06-30', 5.70, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2017-06-30', '2016-07-01', '2017-06-30', 5.80, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2017-06-30', '2016-07-01', '2017-06-30', 45300000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2017/18
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2017/18';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2018-06-30', '2017-07-01', '2018-06-30', 5.10, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2018-06-30', '2017-07-01', '2018-06-30', 5.70, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2018-06-30', '2017-07-01', '2018-06-30', 45900000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2018/19
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2018/19';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2019-06-30', '2018-07-01', '2019-06-30', 5.30, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2019-06-30', '2018-07-01', '2019-06-30', 5.40, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2019-06-30', '2018-07-01', '2019-06-30', 46600000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2019/20
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2019/20';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2020-06-30', '2019-07-01', '2020-06-30', 5.10, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2020-06-30', '2019-07-01', '2020-06-30', 5.80, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2020-06-30', '2019-07-01', '2020-06-30', 47200000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2020/21
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2020/21';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2021-06-30', '2020-07-01', '2021-06-30', 1.50, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2021-06-30', '2020-07-01', '2021-06-30', 4.90, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2021-06-30', '2020-07-01', '2021-06-30', 47800000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2021/22
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2021/22';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2022-06-30', '2021-07-01', '2022-06-30', 5.20, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2022-06-30', '2021-07-01', '2022-06-30', 5.10, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2022-06-30', '2021-07-01', '2022-06-30', 48500000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2022/23
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2022/23';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2023-06-30', '2022-07-01', '2023-06-30', 5.10, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2023-06-30', '2022-07-01', '2023-06-30', 6.20, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2023-06-30', '2022-07-01', '2023-06-30', 49100000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2023/24
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2023/24';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2024-06-30', '2023-07-01', '2024-06-30', 5.60, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2024-06-30', '2023-07-01', '2024-06-30', 5.50, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2024-06-30', '2023-07-01', '2024-06-30', 49800000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2024/25
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2024/25';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2025-06-30', '2024-07-01', '2025-06-30', 5.52, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2025-06-30', '2024-07-01', '2025-06-30', 3.30, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2025-06-30', '2024-07-01', '2025-06-30', 50500000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2025/26
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2025/26';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2026-06-30', '2025-07-01', '2026-06-30', 5.52, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2026-06-30', '2025-07-01', '2026-06-30', 3.10, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2026-06-30', '2025-07-01', '2026-06-30', 51200000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- 2026/27
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2026/27';
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'GDP_GROWTH', 'Real GDP Growth', '2027-06-30', '2026-07-01', '2027-06-30', 5.60, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'GDP_GROWTH');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'INFLATION', 'Average Annual Inflation', '2027-06-30', '2026-07-01', '2027-06-30', 2.80, 'percent', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'INFLATION');
      INSERT INTO macro_data (fiscal_year_id, indicator_code, indicator_name, observation_date, period_start, period_end, value_numeric, unit, source_name, notes)
      SELECT fy_id, 'POPULATION', 'Population', '2027-06-30', '2026-07-01', '2027-06-30', 51900000, 'persons', 'RealPoliticsKE Dataset', 'Based on KNBS Economic Survey with projections'
      WHERE NOT EXISTS (SELECT 1 FROM macro_data WHERE fiscal_year_id = fy_id AND indicator_code = 'POPULATION');

      -- ============================================================
      -- NATIONAL BUDGET (All 16 columns – explicit VALUES)
      -- ON CONFLICT works because fiscal_year_id is UNIQUE in national_budget
      -- ============================================================

      -- 2013/14
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2013/14';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 1640000000000.00, 60000000000.00, 1700000000000.00, 1625000000000.00, 980000000000.00, 545000000000.00, 280000000000.00, 80000000000.00, 1050000000000.00, 1010000000000.00, 330000000000.00, 330000000000.00, 260000000000.00, 1800000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2014/15
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2014/15';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 1720000000000.00, 60000000000.00, 1800000000000.00, 1700000000000.00, 1050000000000.00, 600000000000.00, 300000000000.00, 90000000000.00, 1100000000000.00, 1070000000000.00, 400000000000.00, 400000000000.00, 300000000000.00, 1950000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2015/16
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2015/16';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 1820000000000.00, 60000000000.00, 1900000000000.00, 1800000000000.00, 1120000000000.00, 650000000000.00, 320000000000.00, 100000000000.00, 1150000000000.00, 1130000000000.00, 460000000000.00, 460000000000.00, 320000000000.00, 2100000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2016/17
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2016/17';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 1920000000000.00, 60000000000.00, 2000000000000.00, 1900000000000.00, 1200000000000.00, 680000000000.00, 350000000000.00, 110000000000.00, 1200000000000.00, 1180000000000.00, 500000000000.00, 500000000000.00, 350000000000.00, 2300000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2017/18
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2017/18';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 2020000000000.00, 60000000000.00, 2100000000000.00, 2000000000000.00, 1280000000000.00, 720000000000.00, 380000000000.00, 120000000000.00, 1250000000000.00, 1230000000000.00, 540000000000.00, 540000000000.00, 380000000000.00, 2500000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2018/19
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2018/19';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 2130000000000.00, 60000000000.00, 2230000000000.00, 2100000000000.00, 1350000000000.00, 780000000000.00, 400000000000.00, 130000000000.00, 1300000000000.00, 1280000000000.00, 600000000000.00, 600000000000.00, 400000000000.00, 2700000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2019/20
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2019/20';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 2250000000000.00, 60000000000.00, 2350000000000.00, 2250000000000.00, 1450000000000.00, 850000000000.00, 450000000000.00, 140000000000.00, 1350000000000.00, 1330000000000.00, 650000000000.00, 650000000000.00, 450000000000.00, 3100000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2020/21
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2020/21';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 2100000000000.00, 60000000000.00, 2180000000000.00, 2100000000000.00, 1500000000000.00, 700000000000.00, 480000000000.00, 150000000000.00, 1200000000000.00, 1180000000000.00, 720000000000.00, 720000000000.00, 480000000000.00, 3500000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2021/22
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2021/22';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 2400000000000.00, 60000000000.00, 2500000000000.00, 2350000000000.00, 1600000000000.00, 900000000000.00, 500000000000.00, 160000000000.00, 1400000000000.00, 1380000000000.00, 800000000000.00, 800000000000.00, 500000000000.00, 3800000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2022/23
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2022/23';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 2580000000000.00, 60000000000.00, 2700000000000.00, 2550000000000.00, 1800000000000.00, 950000000000.00, 550000000000.00, 170000000000.00, 1500000000000.00, 1480000000000.00, 900000000000.00, 900000000000.00, 550000000000.00, 4200000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2023/24
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2023/24';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 3100000000000.00, 60000000000.00, 3250000000000.00, 3200000000000.00, 2100000000000.00, 1100000000000.00, 600000000000.00, 200000000000.00, 1900000000000.00, 1880000000000.00, 900000000000.00, 900000000000.00, 600000000000.00, 4800000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2024/25
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2024/25';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 3300000000000.00, 60000000000.00, 3450000000000.00, 3400000000000.00, 2500000000000.00, 1200000000000.00, 650000000000.00, 250000000000.00, 2100000000000.00, 2080000000000.00, 880000000000.00, 880000000000.00, 650000000000.00, 5600000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2025/26
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2025/26';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 3800000000000.00, 60000000000.00, 4000000000000.00, 3900000000000.00, 3223000000000.00, 1309000000000.00, 700000000000.00, 350000000000.00, 2500000000000.00, 2460000000000.00, 1211000000000.00, 1211000000000.00, 700000000000.00, 6200000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

      -- 2026/27
      SELECT id INTO fy_id FROM fiscal_years WHERE fiscal_year = '2026/27';
      INSERT INTO national_budget (fiscal_year_id, budget_estimate, supplementary_estimate, revised_estimate, actual_expenditure, recurrent_expenditure, development_expenditure, debt_service, county_transfers, revenue_forecast, revenue_actual, fiscal_deficit, financing_domestic, financing_external, public_debt, notes)
      VALUES (fy_id, 4000000000000.00, 60000000000.00, 4200000000000.00, 4100000000000.00, 3400000000000.00, 1400000000000.00, 750000000000.00, 380000000000.00, 2700000000000.00, 2650000000000.00, 1300000000000.00, 1300000000000.00, 750000000000.00, 6800000000000.00, 'RealPoliticsKE Dataset - Combined Treasury & KNBS data')
      ON CONFLICT (fiscal_year_id) DO NOTHING;

    END $$;
  `);
};

exports.down = async (pgm) => {
  pgm.sql(`
    DELETE FROM macro_data WHERE source_name = 'RealPoliticsKE Dataset';
    DELETE FROM national_budget WHERE notes LIKE '%RealPoliticsKE Dataset%';
  `);
};