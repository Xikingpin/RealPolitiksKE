import * as fiscalYearRepository from '../repositories/fiscalYearRepository.js';

const normalizeId = (id) => {
  const value = Number(id);
  if (!Number.isInteger(value) || value <= 0) {
    const error = new Error('Fiscal year ID must be a positive integer.');
    error.status = 400;
    error.code = 'INVALID_FISCAL_YEAR_ID';
    throw error;
  }
  return value;
};

export const getAllFiscalYears = () => fiscalYearRepository.getAll();

export const getFiscalYear = async (identifier) => {
  if (/^\d+$/.test(identifier)) {
    return fiscalYearRepository.getById(normalizeId(identifier));
  }
  return fiscalYearRepository.getByCode(identifier);
};

export const getCurrentFiscalYear = () => fiscalYearRepository.getCurrent();
