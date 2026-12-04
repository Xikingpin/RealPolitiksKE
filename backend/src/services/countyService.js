import * as countyRepository from '../repositories/countyRepository.js';
import * as fiscalYearRepository from '../repositories/fiscalYearRepository.js';
import * as allocationRepository from '../repositories/countyAllocationRepository.js';

const validateCountyCode = (code) => {
  if (!/^(00[1-9]|0[1-4][0-9])$/.test(code)) {
    const error = new Error('County code must be between 001 and 047.');
    error.status = 400;
    error.code = 'INVALID_COUNTY_CODE';
    throw error;
  }
};

export const getAllCounties = async (yearCode) => {
  if (!yearCode) return countyRepository.getAll();

  const fiscalYear = await fiscalYearRepository.getByCode(yearCode);
  if (!fiscalYear) return null;

  return countyRepository.getAllWithAllocations(fiscalYear.id);
};

export const getCountyByCode = async (countyCode, yearCode) => {
  validateCountyCode(countyCode);

  const county = await countyRepository.getByCode(countyCode);
  if (!county) return null;

  if (!yearCode) return county;

  const fiscalYear = await fiscalYearRepository.getByCode(yearCode);
  if (!fiscalYear) return null;

  const allocations = await allocationRepository.getByCountyAndFiscalYear(
    county.id,
    fiscalYear.id
  );
  const summary = await allocationRepository.getCountySummaryByFiscalYear(
    county.id,
    fiscalYear.id
  );

  return {
    ...county,
    fiscal_year: fiscalYear.fiscal_year,
    allocations,
    allocation_summary: summary,
  };
};
