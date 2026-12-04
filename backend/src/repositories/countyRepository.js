import { query } from '../config/database.js';

const countySelect = `
  SELECT id, county_code, county_name, capital, region, area_km2,
         ST_AsGeoJSON(boundary)::json AS boundary_geojson
  FROM counties
`;

export const getAll = async () => {
  const result = await query(`${countySelect} ORDER BY county_code;`);
  return result.rows;
};

export const getByCode = async (countyCode) => {
  const result = await query(`${countySelect} WHERE county_code = $1;`, [countyCode]);
  return result.rows[0] ?? null;
};

export const getAllWithAllocations = async (fiscalYearId) => {
  const result = await query(`
    SELECT
      c.id,
      c.county_code,
      c.county_name,
      c.capital,
      c.region,
      c.area_km2,
      ST_AsGeoJSON(c.boundary)::json AS boundary_geojson,
      COUNT(ca.id)::int AS allocation_records,
      SUM(ca.approved_amount) AS total_allocation,
      SUM(ca.revised_amount) AS total_revised,
      SUM(ca.actual_disbursed) AS total_disbursed
    FROM counties c
    LEFT JOIN county_allocations ca
      ON ca.county_id = c.id
     AND ca.fiscal_year_id = $1
    GROUP BY c.id
    ORDER BY c.county_code;
  `, [fiscalYearId]);
  return result.rows;
};
