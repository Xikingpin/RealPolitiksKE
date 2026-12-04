import * as repo from '../repositories/countyEconomyRepository.js';

const validateCountyCode = (code) => {
  if (!/^(00[1-9]|0[1-4][0-9])$/.test(code)) {
    const error = new Error('County code must be between 001 and 047.');
    error.status = 400;
    error.code = 'INVALID_COUNTY_CODE';
    throw error;
  }
};

export const getByCountyCode = async (countyCode) => {
  validateCountyCode(countyCode);
  return repo.getByCountyCode(countyCode);
};

export const getMapMetric = async (metric, year) => {
  return repo.getMapMetric(metric || 'population', Number(year) || 2023);
};

export const METRIC_NAMES = repo.METRIC_NAMES;
