import * as repo from '../repositories/countyHealthRepository.js';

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

export const getAllForYear = async (year) => repo.getAllForYear(Number(year) || 2023);
