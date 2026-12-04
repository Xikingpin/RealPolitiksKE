import { query } from '../config/database.js';

export const getCropsByCountyCode = async (countyCode, crop) => {
  const params = [countyCode];
  let filter = '';
  if (crop) {
    params.push(crop);
    filter = 'AND ccp.crop = $2';
  }
  const result = await query(
    `SELECT ccp.crop, ccp.data_year, ccp.area_ha, ccp.production_tonnes, ccp.yield_tonnes_per_ha, ccp.is_estimated, ccp.source_status, ccp.period_basis
     FROM county_crop_production ccp
     JOIN counties c ON c.id = ccp.county_id
     WHERE c.county_code = $1 ${filter}
     ORDER BY ccp.crop, ccp.data_year`,
    params
  );
  return result.rows;
};

export const getCropAllCountiesForYear = async (crop, year) => {
  const result = await query(
    `SELECT c.county_code, c.county_name, ccp.area_ha, ccp.production_tonnes, ccp.yield_tonnes_per_ha, ccp.is_estimated, ccp.source_status
     FROM counties c
     LEFT JOIN county_crop_production ccp
       ON ccp.county_id = c.id AND ccp.crop = $1 AND ccp.data_year = $2
     ORDER BY c.county_code`,
    [crop, year]
  );
  return result.rows;
};

export const getLivestockByCountyCode = async (countyCode) => {
  const result = await query(
    `SELECT cl.species_group, cl.data_year, cl.metrics
     FROM county_livestock cl
     JOIN counties c ON c.id = cl.county_id
     WHERE c.county_code = $1
     ORDER BY cl.species_group`,
    [countyCode]
  );
  return result.rows;
};

export const getNationalCropSeries = async (crop) => {
  const result = await query(
    `SELECT ccp.data_year,
            SUM(ccp.area_ha) AS area_ha,
            SUM(ccp.production_tonnes) AS production_tonnes,
            CASE WHEN SUM(ccp.area_ha) > 0 THEN SUM(ccp.production_tonnes) / SUM(ccp.area_ha) ELSE NULL END AS yield_tonnes_per_ha,
            BOOL_OR(ccp.is_estimated) AS any_estimated,
            COUNT(*) AS county_count
     FROM county_crop_production ccp
     WHERE ccp.crop = $1
     GROUP BY ccp.data_year
     ORDER BY ccp.data_year`,
    [crop]
  );
  return result.rows;
};

export const getNationalLivestock = async (year) => {
  const result = await query(
    `SELECT cl.species_group, e.key AS metric,
            SUM(NULLIF(e.value, '')::numeric) AS total,
            BOOL_OR(cl.is_estimated) AS any_estimated
     FROM county_livestock cl
     CROSS JOIN LATERAL jsonb_each_text(cl.metrics) AS e
     WHERE cl.data_year = $1 AND e.key <> 'county'
     GROUP BY cl.species_group, e.key
     ORDER BY cl.species_group, e.key`,
    [year]
  );
  return result.rows;
};
