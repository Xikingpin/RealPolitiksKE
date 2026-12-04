import * as parliamentRepository from '../repositories/parliamentRepository.js';
import * as fiscalYearRepository from '../repositories/fiscalYearRepository.js';

export const getRecordsByYear = async (yearCode) => {
  const fiscalYear = await fiscalYearRepository.getByCode(yearCode);
  if (!fiscalYear) return null;

  return {
    fiscal_year: yearCode,
    records: await parliamentRepository.getByFiscalYearId(fiscalYear.id),
  };
};

export const getRecordById = (id) => parliamentRepository.getById(id);
