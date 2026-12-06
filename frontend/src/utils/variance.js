// Neutral, evidence-backed variance observations (decision A4). Replaces the retired riskScore/flags engine.
// Rules: descriptive statistics only; no severity, no rank-as-risk, no causal or conduct language.
import { toNumber, medianKnown } from './valueState.js'

export const MEASURES = {
  '2013/14': { id: 'derived_overall_absorption_pct', label: 'Derived overall absorption (platform-derived from CoB county tables)' },
  '2014/15': { id: 'expenditure_as_pct_of_released_funds', label: 'Expenditure as % of released funds (as reported by the Controller of Budget)' },
}
export const MIN_REPORTING = 5
export const DISCLAIMER = 'Statistical observation against the median of reporting counties. It does not assess cause, legitimacy or conduct; differences can reflect timing, classification or reporting differences.'

export function buildVarianceObservations(rows, fiscalYear, limit = 6) {
  const measure = MEASURES[fiscalYear] || null
  const known = (rows || [])
    .map((r) => ({ county_code: r.county_code, county_name: r.county_name, value: toNumber(r.execution_rate_pct) }))
    .filter((r) => r.value !== null)
  const base = { fiscal_year: fiscalYear, measure, reporting: known.length, total: (rows || []).length, disclaimer: DISCLAIMER }
  if (!measure) return { ...base, status: 'no_measure_defined', observations: [] }
  if (known.length < MIN_REPORTING) return { ...base, status: 'insufficient_coverage', observations: [] }
  const median = medianKnown(known.map((r) => r.value))
  const observations = known
    .map((r) => ({
      county_code: r.county_code,
      county_name: r.county_name,
      value: r.value,
      median,
      difference_pts: Number((r.value - median).toFixed(1)),
      evidence_class: 'DERIVED',
      verification_status: 'PENDING_REVIEW',
    }))
    .sort((a, b) => Math.abs(b.difference_pts) - Math.abs(a.difference_pts) || a.county_code - b.county_code)
    .slice(0, limit)
    .map((o) => ({ ...o, text: `${o.county_name}: ${o.value.toFixed(1)}% vs median ${median.toFixed(1)}% across ${known.length} reporting counties (${o.difference_pts >= 0 ? '+' : '−'}${Math.abs(o.difference_pts).toFixed(1)} percentage points).` }))
  return { ...base, status: 'ok', median, observations }
}
