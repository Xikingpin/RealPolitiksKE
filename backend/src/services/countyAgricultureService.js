import * as repo from '../repositories/countyAgricultureRepository.js';

const validateCountyCode = (code) => {
  if (!/^(00[1-9]|0[1-4][0-9])$/.test(code)) {
    const error = new Error('County code must be between 001 and 047.');
    error.status = 400;
    error.code = 'INVALID_COUNTY_CODE';
    throw error;
  }
};

export const getCropsByCountyCode = async (countyCode, crop) => {
  validateCountyCode(countyCode);
  return repo.getCropsByCountyCode(countyCode, crop);
};

export const getCropAllCountiesForYear = async (crop, year) => {
  if (!crop) {
    const error = new Error("Query param 'crop' is required, e.g. ?crop=maize");
    error.status = 400;
    error.code = 'MISSING_CROP';
    throw error;
  }
  return repo.getCropAllCountiesForYear(crop, Number(year) || 2023);
};

export const getLivestockByCountyCode = async (countyCode) => {
  validateCountyCode(countyCode);
  return repo.getLivestockByCountyCode(countyCode);
};

export const getNationalCropSeries = async (crop) => {
  if (!crop) {
    const error = new Error("Query param 'crop' is required, e.g. ?crop=maize");
    error.status = 400;
    error.code = 'MISSING_CROP';
    throw error;
  }
  return repo.getNationalCropSeries(crop);
};

export const getNationalLivestock = async (year) => repo.getNationalLivestock(Number(year) || 2023);
