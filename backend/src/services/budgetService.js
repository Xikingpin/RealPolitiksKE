import * as budgetRepository from '../repositories/budgetRepository.js';
import * as fiscalYearRepository from '../repositories/fiscalYearRepository.js';

const percentage = (numerator, denominator) => {
  if (numerator == null || denominator == null) return null;
  const n = Number(numerator);
  const d = Number(denominator);
  return Number.isFinite(n) && Number.isFinite(d) && d > 0
    ? Number(((n / d) * 100).toFixed(2))
    : null;
};

export const getBudgetForYear = async (yearCode) => {
  const fiscalYear = await fiscalYearRepository.getByCode(yearCode);
  if (!fiscalYear) return null;

  const budget = await budgetRepository.getByFiscalYearId(fiscalYear.id);
  if (!budget) return null;

  return {
    fiscal_year: yearCode,
    ...budget,
    deficit_percent: percentage(budget.fiscal_deficit, budget.revised_estimate),
    recurrent_percent: percentage(budget.recurrent_expenditure, budget.actual_expenditure),
    development_percent: percentage(budget.development_expenditure, budget.actual_expenditure),
    execution_rate: percentage(budget.actual_expenditure, budget.revised_estimate ?? budget.budget_estimate),
  };
};

export const getBudgetHistory = async () => {
  const history = await budgetRepository.getHistory();
  return history.map((item) => ({
    ...item,
    year_label: item.fiscal_year,
    deficit_percent: percentage(item.fiscal_deficit, item.revised_estimate),
    execution_rate: percentage(item.actual_expenditure, item.revised_estimate ?? item.budget_estimate),
  }));
};
