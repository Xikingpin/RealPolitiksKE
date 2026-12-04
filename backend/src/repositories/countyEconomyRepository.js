import { query } from '../config/database.js';

export const getByCountyCode = async (countyCode) => {
  const population = await query(
    `SELECT cp.data_year, cp.population, cp.land_area_sq_km, cp.population_density, cp.is_census_actual, cp.is_estimated, cp.source_status
     FROM county_population cp JOIN counties c ON c.id = cp.county_id
     WHERE c.county_code = $1 ORDER BY cp.data_year`,
    [countyCode]
  );

  const gdp = await query(
    `SELECT cg.data_year, cg.price_basis, cg.gcp_ksh_million, cg.is_estimated
     FROM county_gdp cg JOIN counties c ON c.id = cg.county_id
     WHERE c.county_code = $1 ORDER BY cg.data_year, cg.price_basis`,
    [countyCode]
  );

  const gdpPerCapita = await query(
    `SELECT gpc.data_year, gpc.gcp_per_capita_ksh, gpc.is_estimated
     FROM county_gdp_per_capita gpc JOIN counties c ON c.id = gpc.county_id
     WHERE c.county_code = $1 ORDER BY gpc.data_year`,
    [countyCode]
  );

  const poverty = await query(
    `SELECT cp.data_year, cp.poverty_rate_pct, cp.survey_round, cp.is_estimated
     FROM county_poverty cp JOIN counties c ON c.id = cp.county_id
     WHERE c.county_code = $1 ORDER BY cp.data_year`,
    [countyCode]
  );

  const workingPopulation = await query(
    `SELECT wp.data_year, wp.male, wp.female, wp.total, wp.is_estimated
     FROM county_working_population wp JOIN counties c ON c.id = wp.county_id
     WHERE c.county_code = $1 ORDER BY wp.data_year`,
    [countyCode]
  );

  const gva = await query(
    `SELECT gva.data_year, gva.activity, gva.value_ksh_million, gva.is_estimated
     FROM county_gva_by_activity gva JOIN counties c ON c.id = gva.county_id
     WHERE c.county_code = $1 ORDER BY gva.data_year, gva.value_ksh_million DESC`,
    [countyCode]
  );
  const gvaByYear = {};
  for (const row of gva.rows) {
    if (!gvaByYear[row.data_year]) gvaByYear[row.data_year] = { is_estimated: row.is_estimated, activities: [] };
    gvaByYear[row.data_year].activities.push({ activity: row.activity, value_ksh_million: row.value_ksh_million });
  }

  return {
    population: population.rows,
    gdp: gdp.rows,
    gdp_per_capita: gdpPerCapita.rows,
    poverty: poverty.rows,
    working_population: workingPopulation.rows,
    gva_by_activity: gvaByYear,
  };
};

const MAP_METRICS = {
  population: {
    sql: `SELECT c.county_code, c.county_name, cp.population AS value, cp.is_estimated
          FROM counties c LEFT JOIN county_population cp ON cp.county_id = c.id AND cp.data_year = $1
          ORDER BY c.county_code`,
  },
  gdp_current: {
    sql: `SELECT c.county_code, c.county_name, cg.gcp_ksh_million AS value, cg.is_estimated
          FROM counties c LEFT JOIN county_gdp cg ON cg.county_id = c.id AND cg.data_year = $1 AND cg.price_basis = 'current'
          ORDER BY c.county_code`,
  },
  gdp_constant: {
    sql: `SELECT c.county_code, c.county_name, cg.gcp_ksh_million AS value, cg.is_estimated
          FROM counties c LEFT JOIN county_gdp cg ON cg.county_id = c.id AND cg.data_year = $1 AND cg.price_basis = 'constant_2016'
          ORDER BY c.county_code`,
  },
  gdp_per_capita: {
    sql: `SELECT c.county_code, c.county_name, gpc.gcp_per_capita_ksh AS value, gpc.is_estimated
          FROM counties c LEFT JOIN county_gdp_per_capita gpc ON gpc.county_id = c.id AND gpc.data_year = $1
          ORDER BY c.county_code`,
  },
  poverty: {
    sql: `SELECT c.county_code, c.county_name, cp.poverty_rate_pct AS value, cp.is_estimated
          FROM counties c LEFT JOIN county_poverty cp ON cp.county_id = c.id AND cp.data_year = $1
          ORDER BY c.county_code`,
  },
  working_population: {
    sql: `SELECT c.county_code, c.county_name, wp.total AS value, wp.is_estimated
          FROM counties c LEFT JOIN county_working_population wp ON wp.county_id = c.id AND wp.data_year = $1
          ORDER BY c.county_code`,
  },
};

export const getMapMetric = async (metric, year) => {
  const cfg = MAP_METRICS[metric];
  if (!cfg) {
    const error = new Error(`Unknown metric '${metric}'. Valid: ${Object.keys(MAP_METRICS).join(', ')}`);
    error.status = 400;
    error.code = 'INVALID_METRIC';
    throw error;
  }
  const result = await query(cfg.sql, [year]);
  return result.rows;
};

export const METRIC_NAMES = Object.keys(MAP_METRICS);
