import * as allocationRepository from '../repositories/countyAllocationRepository.js';
import * as countyRepository from '../repositories/countyRepository.js';
import * as fiscalYearRepository from '../repositories/fiscalYearRepository.js';

export const getByCountyAndFiscalYear = async (countyCode, yearCode) => {
  const county = await countyRepository.getByCode(countyCode);
  if (!county) return null;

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
    fiscal_year: yearCode,
    county: {
      code: county.county_code,
      name: county.county_name,
    },
    summary,
    allocations,
  };
};

export const getByFiscalYear = async (yearCode) => {
  const fiscalYear = await fiscalYearRepository.getByCode(yearCode);
  if (!fiscalYear) return null;
  return {
    fiscal_year: yearCode,
    allocations: await allocationRepository.getByFiscalYear(fiscalYear.id),
  };
};
