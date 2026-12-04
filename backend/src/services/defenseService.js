import * as defenseRepository from '../repositories/defenseRepository.js';
import * as fiscalYearRepository from '../repositories/fiscalYearRepository.js';

const percentage = (numerator, denominator) => {
  const n = Number(numerator ?? 0);
  const d = Number(denominator ?? 0);
  return d > 0 ? Number(((n / d) * 100).toFixed(2)) : 0;
};

export const getDefenseForYear = async (yearCode) => {
  const fiscalYear = await fiscalYearRepository.getByCode(yearCode);
  if (!fiscalYear) return null;

  const defense = await defenseRepository.getByFiscalYearId(fiscalYear.id);
  if (!defense) return null;

  return {
    fiscal_year: yearCode,
    ...defense,
    execution_rate: percentage(defense.actual_expenditure, defense.budget_allocation),
  };
};

export const getDefenseHistory = async () => defenseRepository.getHistory();
