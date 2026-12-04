import * as gazetteRepository from '../repositories/gazetteRepository.js';
import * as fiscalYearRepository from '../repositories/fiscalYearRepository.js';

export const getGazettesByYear = async (yearCode) => {
  const fiscalYear = await fiscalYearRepository.getByCode(yearCode);
  if (!fiscalYear) return null;

  return {
    fiscal_year: yearCode,
    records: await gazetteRepository.getByFiscalYearId(fiscalYear.id),
  };
};

export const getGazetteById = (id) => gazetteRepository.getById(id);
