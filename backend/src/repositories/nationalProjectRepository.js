import { query } from '../config/database.js';

export const getAll = async (fiscalYear, stateDepartment) => {
  const conditions = ['fy.fiscal_year = $1'];
  const params = [fiscalYear];
  if (stateDepartment) {
    params.push(`%${stateDepartment}%`);
    conditions.push(`npp.state_department ILIKE $${params.length}`);
  }
  const result = await query(
    `SELECT npp.state_department, npp.programme, npp.sub_programme, npp.key_output,
            npp.indicator, npp.target_value, npp.achieved_value, npp.variance, npp.notes
     FROM national_project_performance npp
     JOIN fiscal_years fy ON fy.id = npp.fiscal_year_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY npp.state_department, npp.key_output`,
    params
  );
  return result.rows;
};
