import * as repo from '../repositories/countyBudgetPerformanceRepository.js';

const validateCountyCode = (code) => {
  if (!/^(00[1-9]|0[1-4][0-9])$/.test(code)) {
    const error = new Error('County code must be between 001 and 047.');
    error.status = 400;
    error.code = 'INVALID_COUNTY_CODE';
    throw error;
  }
};

export const getByCountyAndFiscalYear = async (countyCode, fiscalYear = '2024/25') => {
  validateCountyCode(countyCode);
  return repo.getByCountyAndFiscalYear(countyCode, fiscalYear);
};

export const getExecutionRateAllCounties = async (fiscalYear = '2024/25') => {
  return repo.getExecutionRateAllCounties(fiscalYear);
};
