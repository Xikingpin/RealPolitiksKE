import { toNumber } from './valueState.js'

/**
 * The only sanctioned revenue-minus-expenditure figure (decision A6).
 * Always DERIVED, always carries formula, scope and the fiscal-year period; null if any input is missing.
 */
export function revenueMinusExpenditure(budget, fiscalYear) {
  const revenue = toNumber(budget?.revenue_actual)
  const expenditure = toNumber(budget?.actual_expenditure)
  if (revenue === null || expenditure === null) return null
  return {
    value: revenue - expenditure,
    evidenceClass: 'DERIVED',
    formula: 'Tax and non-tax revenue (actual) − national recurrent and development expenditure (actual)',
    scope: 'Excludes grants, borrowing/financing and the county government line. Not the published fiscal deficit.',
    period: { label: fiscalYear?.fiscal_year ?? null, start: fiscalYear?.start_date ?? null, end: fiscalYear?.end_date ?? null },
    inputs: [
      { name: 'revenue_actual', value: revenue, source: budget?.source_document ?? null, table: budget?.source_table ?? null },
      { name: 'actual_expenditure', value: expenditure, source: budget?.source_document ?? null, table: budget?.source_table ?? null },
    ],
  }
}
