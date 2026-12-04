import { query } from '../config/database.js';

export const getByCountyCode = async (countyCode) => {
  const result = await query(
    `SELECT chf.data_year, chf.total_facilities, chf.category_breakdown, chf.beds, chf.cots
     FROM county_health_facilities chf
     JOIN counties c ON c.id = chf.county_id
     WHERE c.county_code = $1
     ORDER BY chf.data_year DESC`,
    [countyCode]
  );
  return result.rows;
};

export const getAllForYear = async (year = 2023) => {
  const result = await query(
    `SELECT c.county_code, c.county_name, chf.total_facilities, chf.beds, chf.cots
     FROM counties c
     LEFT JOIN county_health_facilities chf ON chf.county_id = c.id AND chf.data_year = $1
     ORDER BY c.county_code`,
    [year]
  );
  return result.rows;
};
