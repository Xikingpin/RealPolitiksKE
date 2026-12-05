import * as budgetRepository from '../repositories/budgetRepository.js';
import * as fiscalYearRepository from '../repositories/fiscalYearRepository.js';
import { classifyStatus, derivedEvidence } from '../domain/evidence.js';

export const percentage = (numerator, denominator) => {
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

  const denominatorName = budget.revised_estimate != null ? 'revised_estimate' : 'budget_estimate';
  const denominator = budget.revised_estimate ?? budget.budget_estimate;
  const ratio = (name, formula, numeratorName, numerator, denName, den, extra = {}) => ({
    value: percentage(numerator, den),
    unit: 'percent',
    ...derivedEvidence(formula, { [numeratorName]: numerator ?? null, [denName]: den ?? null }),
    ...extra,
  });

  return {
    fiscal_year: yearCode,
    ...budget,
    // Flat fields kept for backward compatibility. They are platform calculations: see `derived` for formula and inputs.
    deficit_percent: percentage(budget.fiscal_deficit, budget.revised_estimate),
    recurrent_percent: percentage(budget.recurrent_expenditure, budget.actual_expenditure),
    development_percent: percentage(budget.development_expenditure, budget.actual_expenditure),
    execution_rate: percentage(budget.actual_expenditure, denominator),
    evidence: classifyStatus(budget.source_status),
    derived: {
      execution_rate: ratio('execution_rate', `actual_expenditure ÷ ${denominatorName} × 100`, 'actual_expenditure', budget.actual_expenditure, denominatorName, denominator, {
        comparability: `Denominator basis: ${budget.measurement_basis ?? 'not recorded'}. The revised-estimate basis (gross or net of appropriations in aid) differs between fiscal years; do not compare this ratio across years without checking it.`,
      }),
      deficit_percent: ratio('deficit_percent', 'fiscal_deficit ÷ revised_estimate × 100', 'fiscal_deficit', budget.fiscal_deficit, 'revised_estimate', budget.revised_estimate, {
        comparability: 'Share of the revised expenditure estimate; NOT a percentage of GDP.',
      }),
      recurrent_percent: ratio('recurrent_percent', 'recurrent_expenditure ÷ actual_expenditure × 100', 'recurrent_expenditure', budget.recurrent_expenditure, 'actual_expenditure', budget.actual_expenditure),
      development_percent: ratio('development_percent', 'development_expenditure ÷ actual_expenditure × 100', 'development_expenditure', budget.development_expenditure, 'actual_expenditure', budget.actual_expenditure),
    },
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
